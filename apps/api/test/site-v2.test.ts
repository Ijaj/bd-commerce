import type { INestApplication } from '@nestjs/common';
import type Redis from 'ioredis';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service';
import { REDIS } from '../src/redis/redis.module';
import { SiteDeliveryService } from '../src/settings/site-delivery.service';
import { createApp, createOwner, resetDb } from './helpers';

describe('public site payload (storefront v2)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  beforeEach(async () => {
    await resetDb(app);
    // orders from earlier test files reference zones (RESTRICT FK): clear them with the zones
    await prisma.$executeRawUnsafe('TRUNCATE delivery_zones CASCADE');
    app.get(SiteDeliveryService).invalidate();
  });
  afterAll(() => app.close());

  const site = () => request(app.getHttpServer()).get('/v1/public/site');

  it('returns contact defaults, an empty zone list and no announcement', async () => {
    const res = await site().expect(200);
    expect(res.body.contact).toEqual({
      hotline: '',
      email: '',
      whatsapp: '',
      address: { en: '', bn: '' },
      social: { facebook: '', instagram: '', youtube: '', tiktok: '' },
    });
    expect(res.body.announcement).toBeNull();
    expect(res.body.delivery).toEqual({ zones: [] });
  });

  it('still parses an old stored override that has only hotline and email', async () => {
    await prisma.setting.upsert({
      where: { key: 'shop_contact' },
      create: { key: 'shop_contact', value: { hotline: '16000', email: 'a@b.test' } },
      update: { value: { hotline: '16000', email: 'a@b.test' } },
    });
    await app.get<Redis>(REDIS).del('settings:overrides');
    const res = await site().expect(200);
    expect(res.body.contact).toMatchObject({
      hotline: '16000',
      email: 'a@b.test',
      whatsapp: '',
      address: { en: '', bn: '' },
      social: { facebook: '', instagram: '', youtube: '', tiktok: '' },
    });
  });

  it('returns the new contact fields and announcement endsAt only while the bar shows', async () => {
    const { agent } = await createOwner(app);
    await agent
      .put('/v1/admin/settings/shop_contact')
      .send({
        value: {
          hotline: '09600-000000',
          email: 'help@x.test',
          whatsapp: '8801700000000',
          address: { en: 'Dhaka', bn: 'ঢাকা' },
          social: { facebook: 'https://facebook.com/x', instagram: '', youtube: '', tiktok: '' },
        },
      })
      .expect(204);
    const endsAt = new Date(Date.now() + 3_600_000).toISOString();
    const bar = { enabled: true, text: { en: 'Sale', bn: 'সেল' }, link: '/offers', startsAt: null };
    await agent
      .put('/v1/admin/settings/announcement_bar')
      .send({ value: { ...bar, endsAt } })
      .expect(204);
    const shown = await site().expect(200);
    expect(shown.body.contact.whatsapp).toBe('8801700000000');
    expect(shown.body.contact.social.facebook).toBe('https://facebook.com/x');
    expect(shown.body.announcement).toEqual({ text: bar.text, link: '/offers', endsAt });

    await agent
      .put('/v1/admin/settings/announcement_bar')
      .send({ value: { ...bar, endsAt: new Date(Date.now() - 1000).toISOString() } })
      .expect(204);
    expect((await site().expect(200)).body.announcement).toBeNull();
  });

  it('lists zones sorted by sort then name, and refreshes after an admin zone write', async () => {
    const { agent } = await createOwner(app);
    const mk = (nameEn: string, sort: number, extra: object = {}) =>
      agent
        .post('/v1/admin/delivery-zones')
        .send({ nameEn, baseChargeP: 6000, etaMinDays: 1, etaMaxDays: 2, sort, ...extra });
    const a = await mk('Zeta', 1, { isDefault: true });
    expect(a.status).toBe(201);
    await mk('Beta', 2).expect(201);
    await mk('Alpha', 2, { baseChargeP: 10000, freeAboveP: 300000 }).expect(201);

    const first = await site().expect(200);
    expect(first.body.delivery.zones.map((z: { nameEn: string }) => z.nameEn)).toEqual([
      'Zeta',
      'Alpha',
      'Beta',
    ]);
    expect(first.body.delivery.zones[1]).toMatchObject({
      nameBn: null,
      chargeP: 10000,
      etaMinDays: 1,
      etaMaxDays: 2,
      freeAboveP: 300000,
      isDefault: false,
    });

    await agent
      .patch(`/v1/admin/delivery-zones/${a.body.id}`)
      .send({ baseChargeP: 7000 })
      .expect(200);
    const after = await site().expect(200);
    expect(after.body.delivery.zones[0].chargeP).toBe(7000);

    const beta = first.body.delivery.zones[2];
    await agent.delete(`/v1/admin/delivery-zones/${beta.id}`).expect(204);
    expect((await site().expect(200)).body.delivery.zones).toHaveLength(2);
  });
});
