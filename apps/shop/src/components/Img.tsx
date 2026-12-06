import type { ImageSet } from '~/lib/types';
import { Icon, type IconName } from './Icon';
import s from './Img.module.css';

export type Tint = 'indigo' | 'teal' | 'amber' | 'rose' | 'sky' | 'lime' | 'violet' | 'slate';
export const TINTS: Tint[] = ['indigo', 'teal', 'amber', 'rose', 'sky', 'lime', 'violet', 'slate'];

/** Stable tint from any string (slug/id), so a product keeps its colour across pages. */
export function tintFor(seed: string): Tint {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length] ?? 'slate';
}

/**
 * Responsive <img> from an ImageSet (imgproxy WebP at 320/640/1200 wide).
 * Lazy by default; pass `priority` for the LCP image (eager + fetchpriority high).
 * `sizes` must describe the rendered width, e.g. "(max-width: 640px) 50vw, 200px".
 * With no image it renders an aspect-ratio placeholder (tinted glyph, like the v2 boards' `bdc-ph`)
 * so layout does not jump. `tint`/`glyph` only matter for the placeholder.
 */
export function Img({
  image,
  sizes,
  priority = false,
  alt,
  className,
  placeholderRatio = 1,
  tint = 'slate',
  glyph = 'package',
}: {
  image: ImageSet | null;
  sizes: string;
  priority?: boolean;
  /** Overrides image.alt; use "" for purely decorative images. */
  alt?: string;
  className?: string;
  placeholderRatio?: number;
  tint?: Tint;
  glyph?: IconName;
}) {
  if (!image) {
    return (
      <div
        className={`${s.ph} bdc-tint-${tint} ${className ?? ''}`}
        style={{ aspectRatio: placeholderRatio }}
        aria-hidden="true"
        data-ph-root=""
      >
        <span className={s.layer} data-ph="a">
          <Icon name={glyph} size={48} className={s.glyph} />
        </span>
        <span className={`${s.layer} ${s.layerB}`} data-ph="b">
          <Icon name={glyph} size={48} className={s.glyph} />
        </span>
      </div>
    );
  }
  return (
    // biome-ignore lint/performance/noImgElement: imgproxy already serves sized WebP; next/image is disabled
    <img
      className={`${s.img} ${className ?? ''}`}
      src={image.url640}
      srcSet={`${image.url320} 320w, ${image.url640} 640w, ${image.url1200} 1200w`}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt ?? ''}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}
