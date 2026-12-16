import type { PrismaClient } from '../generated/prisma/client';
import type { SettingsService } from '../settings/settings.service';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const FLASH_NAME = 'Demo flash sale';

/** Storefront v2 demo content (C102 B4): contact details, announcement bar, WINTER10, one live flash sale. */
export async function seedDemoV2(prisma: PrismaClient, settings: SettingsService) {
  const now = Date.now();

  await settings.set(
    'shop_contact',
    {
      hotline: '09600-000000',
      email: 'help@shopname.test',
      whatsapp: '8801700000000',
      address: {
        en: 'House 12, Road 5, Dhanmondi, Dhaka 1209',
        bn: 'বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা ১২০৯',
      },
      social: {
        facebook: 'https://facebook.com/shopname',
        instagram: '',
        youtube: 'https://youtube.com/@shopname',
        tiktok: '',
      },
    },
    null,
  );
  await settings.set(
    'announcement_bar',
    {
      enabled: true,
      text: {
        en: 'Winter Fest: extra 10% off with code WINTER10',
        bn: 'উইন্টার ফেস্ট: WINTER10 কোডে অতিরিক্ত ১০% ছাড়',
      },
      link: '/offers',
      startsAt: null,
      endsAt: new Date(now + 7 * DAY).toISOString(),
    },
    null,
  );

  const coupon = await prisma.coupon.findUnique({ where: { code: 'WINTER10' } });
  if (!coupon) {
    await prisma.coupon.create({
      data: {
        name: 'Winter Fest 10%',
        kind: 'code',
        code: 'WINTER10',
        type: 'percent',
        value: 1000,
        maxDiscountP: 100_000,
        minOrderP: 100_000,
        visibility: 'public',
        status: 'active',
        termsEn: 'Extra 10% off, up to ৳1,000, on orders of ৳1,000 or more.',
        termsBn: '১,০০০ টাকা বা তার বেশি অর্ডারে সর্বোচ্চ ১,০০০ টাকা পর্যন্ত অতিরিক্ত ১০% ছাড়।',
      },
    });
  }

  await prisma.flashSale.deleteMany({ where: { nameEn: FLASH_NAME } });
  const variants = await prisma.variant.findMany({
    where: {
      isActive: true,
      product: { slug: { startsWith: 'demo-' }, status: 'active' },
      flashItems: { none: { flashSale: { isActive: true, endsAt: { gt: new Date(now) } } } },
    },
    orderBy: [{ productId: 'asc' }, { sort: 'asc' }, { id: 'asc' }],
    distinct: ['productId'],
    take: 6,
  });
  if (variants.length === 0) return { flashItems: 0 };
  const limits = [20, 30, 25, 40, 50, 35];
  const sold = [14, 3, 22, 0, 31, 9];
  await prisma.flashSale.create({
    data: {
      nameEn: FLASH_NAME,
      nameBn: 'ডেমো ফ্ল্যাশ সেল',
      startsAt: new Date(now - HOUR),
      endsAt: new Date(now + 2 * DAY),
      items: {
        createMany: {
          data: variants.map((v, i) => {
            const qtyLimit = limits[i] ?? 20;
            return {
              variantId: v.id,
              flashPriceP: Math.max(100, Math.round((v.priceP * 0.8) / 100) * 100),
              qtyLimit,
              qtySold: Math.min(sold[i] ?? 0, qtyLimit),
              sort: i,
            };
          }),
        },
      },
    },
  });
  return { flashItems: variants.length };
}
