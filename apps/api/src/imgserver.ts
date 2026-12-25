/**
 * Minimal imgproxy-compatible image server (sharp + S3), for hosts where the official imgproxy build
 * cannot run (e.g. Jetson Nano: its arm64 build needs a newer CPU, exit 132 = illegal instruction).
 * Serves exactly the URLs `media/imgproxy.ts` signs:  /{signature}/rs:{fit|fill}:{w}:{h}/{base64url source}.{ext}
 * Run: node dist/imgserver.js  (env: IMGPROXY_KEY, IMGPROXY_SALT, S3_*; PORT default 8080).
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer, type ServerResponse } from 'node:http';
import { GetObjectCommand, NoSuchKey, S3Client } from '@aws-sdk/client-s3';
import sharp from 'sharp';

function need(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`imgserver: missing env ${name}`);
  return v;
}

const KEY = Buffer.from(need('IMGPROXY_KEY'), 'hex');
const SALT = Buffer.from(need('IMGPROXY_SALT'), 'hex');
const BUCKET = need('S3_BUCKET_PRODUCTS');
const PORT = Number(process.env.IMGSERVER_PORT ?? 8080);
const MAX_DIM = 4000;
const MAX_CONCURRENT = Number(process.env.IMGSERVER_CONCURRENCY ?? 2);

const s3 = new S3Client({
  endpoint: need('S3_ENDPOINT'),
  region: need('S3_REGION'),
  forcePathStyle: true,
  credentials: {
    accessKeyId: need('S3_ACCESS_KEY_ID'),
    secretAccessKey: need('S3_SECRET_ACCESS_KEY'),
  },
});

sharp.cache(false);
sharp.concurrency(1);

const FORMATS = {
  webp: 'image/webp',
  avif: 'image/avif',
  jpg: 'image/jpeg',
  png: 'image/png',
} as const;
type Format = keyof typeof FORMATS;

// Small semaphore: the Nano has 4 GB RAM shared with everything else.
let active = 0;
const waiting: Array<() => void> = [];
async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (active >= MAX_CONCURRENT) await new Promise<void>((r) => waiting.push(r));
  active++;
  try {
    return await fn();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

function sign(path: string): Buffer {
  return createHmac('sha256', KEY).update(SALT).update(path).digest();
}

interface Job {
  key: string;
  resize: 'fit' | 'fill';
  width: number;
  height: number;
  format: Format;
}

/** Parses + verifies a signed path; null = reject. */
export function parse(url: string): Job | null {
  const m =
    /^\/([A-Za-z0-9_-]+)(\/rs:(fit|fill):(\d+):(\d+)\/([A-Za-z0-9_-]+)\.(webp|avif|jpg|png))$/.exec(
      url.split('?')[0] ?? '',
    );
  if (!m) return null;
  const [, sig = '', path = '', resize, w, h, src = '', ext] = m;
  const given = Buffer.from(sig, 'base64url');
  const expected = sign(path);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const source = Buffer.from(src, 'base64url').toString('utf8');
  const prefix = `s3://${BUCKET}/`;
  if (!source.startsWith(prefix)) return null;
  const width = Math.min(Number(w), MAX_DIM);
  const height = Math.min(Number(h), MAX_DIM);
  return {
    key: source.slice(prefix.length),
    resize: resize as Job['resize'],
    width,
    height,
    format: ext as Format,
  };
}

async function render(job: Job): Promise<Buffer | null> {
  let input: Uint8Array;
  try {
    const obj = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: job.key }));
    if (!obj.Body) return null;
    input = await obj.Body.transformToByteArray();
  } catch (err) {
    if (err instanceof NoSuchKey || (err as { name?: string }).name === 'NotFound') return null;
    throw err;
  }
  let img = sharp(input, { limitInputPixels: 40_000_000 }).rotate();
  if (job.width || job.height) {
    img = img.resize({
      width: job.width || undefined,
      height: job.height || undefined,
      // imgproxy: fit = inside the box, fill = crop to cover it; neither enlarges by default
      fit: job.resize === 'fill' && job.width && job.height ? 'cover' : 'inside',
      withoutEnlargement: true,
    });
  }
  switch (job.format) {
    case 'webp':
      return img.webp({ quality: 80 }).toBuffer();
    case 'avif':
      return img.avif({ quality: 60 }).toBuffer();
    case 'jpg':
      return img.flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    case 'png':
      return img.png().toBuffer();
  }
}

function send(res: ServerResponse, status: number, body: string | Buffer, type = 'text/plain') {
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control':
      status === 200 && type !== 'text/plain' ? 'public, max-age=31536000, immutable' : 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

const server = createServer((req, res) => {
  const url = req.url ?? '/';
  if (url === '/health') return send(res, 200, 'ok');
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'method not allowed');
  const job = parse(url);
  if (!job) return send(res, 403, 'invalid url or signature');
  withSlot(() => render(job))
    .then((out) => (out ? send(res, 200, out, FORMATS[job.format]) : send(res, 404, 'not found')))
    .catch((err) => {
      console.error('imgserver: render failed', job.key, err instanceof Error ? err.message : err);
      send(res, 500, 'render failed');
    });
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => console.log(`imgserver listening on :${PORT}`));
  for (const sig of ['SIGTERM', 'SIGINT'] as const)
    process.on(sig, () => server.close(() => process.exit(0)));
}
