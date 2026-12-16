import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { seedDemoCatalog } from '../src/seed/demo-catalog';
import { seedDemoV2 } from '../src/seed/demo-v2';
import { SettingsService } from '../src/settings/settings.service';
import { createApp, resetDb } from './helpers';

describe('demo content for storefront v2', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  beforeEach(async () => {
    await resetDb(app);
    await prisma.flashSale.deleteMany();
    await prisma.coupon.deleteMany({ where: { code: 'WINTER10' } });
    if ((await prisma.seller.count()) === 0) {
      await prisma.seller.create({ data: { name: 'BD Commerce' } });
    }
  });
  afterAll(() => app.close());

  it('is idempotent and leaves one live flash sale, one WINTER10 and the site settings', async () => {
    const settings = app.get(SettingsService);
    await seedDemoCatalog(prisma);
    await seedDemoV2(prisma, settings);
    await seedDemoV2(prisma, settings);

    const sales = await prisma.flashSale.findMany({ include: { items: true } });
    expect(sales).toHaveLength(1);
    const [sale] = sales;
    expect(sale.nameEn).toBe('Demo flash sale');
    expect(sale.startsAt.getTime()).toBeLessThan(Date.now());
    expect(sale.endsAt.getTime()).toBeGreaterThan(Date.now());
    expect(sale.items).toHaveLength(6);
    for (const i of sale.items) {
      expect(i.qtyLimit).toBeGreaterThanOrEqual(20);
      expect(i.qtyLimit).toBeLessThanOrEqual(50);
      expect(i.qtySold).toBeLessThanOrEqual(i.qtyLimit);
    }
    expect(sale.items.some((i) => i.qtySold > 0)).toBe(true);
    expect(await prisma.coupon.count({ where: { code: 'WINTER10' } })).toBe(1);

    const site = await request(app.getHttpServer()).get('/v1/public/site').expect(200);
    expect(site.body.contact).toMatchObject({
      hotline: '09600-000000',
      whatsapp: '8801700000000',
    });
    expect(site.body.announcement).toMatchObject({ link: '/offers' });
    expect(site.body.announcement.endsAt).toBeTruthy();
    expect(site.body.delivery.zones.length).toBeGreaterThan(0);

    const flash = await request(app.getHttpServer()).get('/v1/public/flash-sales').expect(200);
    expect(JSON.stringify(flash.body)).toContain('Demo flash sale');
  });
});
