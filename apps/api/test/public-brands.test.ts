import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { createApp, resetDb } from './helpers';

describe('GET /v1/public/brands', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let sellerId: string;
  let catId: string;
  let hiddenCatId: string;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  beforeEach(async () => {
    await resetDb(app);
    sellerId =
      (await prisma.seller.findFirst())?.id ??
      (await prisma.seller.create({ data: { name: 'S' } })).id;
    const mkCat = async (slug: string, isActive: boolean) => {
      const id = randomUUID();
      await prisma.category.create({
        data: { id, level: 1, path: `/${id}/`, nameEn: slug, slug, isActive },
      });
      return id;
    };
    catId = await mkCat('cat', true);
    hiddenCatId = await mkCat('hidden-cat', false);
  });
  afterAll(() => app.close());

  const get = (q = '') => request(app.getHttpServer()).get(`/v1/public/brands${q}`);

  async function brand(slug: string, nameEn: string, active = true, logo = false) {
    const media = logo
      ? await prisma.media.create({
          data: {
            storageKey: `media/2026/12/${randomUUID()}.png`,
            mime: 'image/png',
            width: 200,
            height: 100,
            bytes: 100,
          },
        })
      : null;
    return prisma.brand.create({
      data: { slug, nameEn, nameBn: `${nameEn}-bn`, active, logoMediaId: media?.id },
    });
  }

  async function product(
    brandId: string,
    slug: string,
    o: { status?: 'active' | 'draft'; cat?: string; noVariant?: boolean; future?: boolean } = {},
  ) {
    await prisma.product.create({
      data: {
        sellerId,
        brandId,
        primaryCategoryId: o.cat ?? catId,
        titleEn: slug,
        slug,
        status: o.status ?? 'active',
        publishedAt: o.future
          ? new Date(Date.now() + 86_400_000)
          : new Date(Date.now() - 86_400_000),
        variants: o.noVariant
          ? undefined
          : { create: [{ sku: slug, priceP: 1000, inventory: { create: { onHand: 5 } } }] },
      },
    });
  }

  it('counts only storefront-visible products and orders by count then name', async () => {
    const a = await brand('alpha', 'Alpha');
    const b = await brand('beta', 'Beta');
    const c = await brand('gamma', 'Gamma');
    const off = await brand('off', 'Off', false);
    const empty = await brand('empty', 'Empty');
    await product(a.id, 'a1');
    await product(b.id, 'b1');
    await product(b.id, 'b2');
    await product(c.id, 'c1');
    await product(c.id, 'c-draft', { status: 'draft' });
    await product(c.id, 'c-future', { future: true });
    await product(c.id, 'c-hidden-cat', { cat: hiddenCatId });
    await product(c.id, 'c-novariant', { noVariant: true });
    await product(off.id, 'off1');
    expect(empty.id).toBeTruthy();

    const res = await get().expect(200);
    expect(res.headers['cache-control']).toBe('public, max-age=300');
    expect(
      res.body.items.map((i: { slug: string; productCount: number }) => [i.slug, i.productCount]),
    ).toEqual([
      ['beta', 2],
      ['alpha', 1],
      ['gamma', 1],
    ]);
    expect(res.body.items[0]).toMatchObject({ nameEn: 'Beta', nameBn: 'Beta-bn', logo: null });
  });

  it('returns a logo image set when the brand has one, and honours limit', async () => {
    const a = await brand('alpha', 'Alpha', true, true);
    const b = await brand('beta', 'Beta');
    await product(a.id, 'a1');
    await product(b.id, 'b1');
    await product(b.id, 'b2');

    const res = await get().expect(200);
    const alpha = res.body.items.find((i: { slug: string }) => i.slug === 'alpha');
    expect(alpha.logo).toMatchObject({ width: 200, height: 100 });
    expect(typeof alpha.logo.url320).toBe('string');

    const one = await get('?limit=1').expect(200);
    expect(one.body.items).toHaveLength(1);
    expect(one.body.items[0].slug).toBe('beta');
    await get('?limit=0').expect(400);
    await get('?limit=49').expect(400);
  });

  it('returns an empty list with no brands', async () => {
    expect((await get().expect(200)).body).toEqual({ items: [] });
  });
});
