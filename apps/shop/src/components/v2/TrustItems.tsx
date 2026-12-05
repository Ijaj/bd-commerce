/* L0 STUB (brief-shop-v2 §4.4): final props, placeholder implementation. Owner: C. */
import { Icon, type IconName } from '~/components/Icon';
import type { Lang } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import { deliverySummary } from '~/lib/site';
import type { SiteStatus } from '~/lib/types';

export function TrustItems({
  lang,
  site,
  layout,
}: {
  lang: Lang;
  site: SiteStatus | null;
  layout: 'strip' | 'row' | 'list';
}) {
  const bn = lang === 'bn';
  const d = deliverySummary(site);
  const delivery = d
    ? bn
      ? `${formatPrice(d.minChargeP, lang)} থেকে · ${localizeDigits(String(d.minDays), lang)}–${localizeDigits(String(d.maxDays), lang)} দিন`
      : `From ${formatPrice(d.minChargeP, lang)} · ${d.minDays}–${d.maxDays} days`
    : bn
      ? 'সারা দেশে ডেলিভারি'
      : 'Delivery all over Bangladesh';
  const items: { icon: IconName; t: string; s: string }[] = [
    {
      icon: 'cod',
      t: bn ? 'ক্যাশ অন ডেলিভারি' : 'Cash on delivery',
      s: bn ? 'হাতে পেয়ে টাকা দিন' : 'Pay when it arrives',
    },
    { icon: 'truck', t: bn ? 'দ্রুত ডেলিভারি' : 'Fast delivery', s: delivery },
    {
      icon: 'return',
      t: bn ? 'সহজ রিটার্ন' : 'Easy returns',
      s: bn ? 'নীতিমালা অনুযায়ী' : 'See our returns policy',
    },
    {
      icon: 'shield',
      t: bn ? '১০০% আসল পণ্য' : '100% genuine',
      s: bn ? 'ব্র্যান্ড থেকে সংগ্রহ' : 'Sourced from brands',
    },
  ];
  return (
    <ul
      data-layout={layout}
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 12,
        listStyle: 'none',
        padding: 0,
      }}
    >
      {items.map((x) => (
        <li key={x.icon} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Icon name={x.icon} />
          <span>
            <strong>{x.t}</strong> <span>{x.s}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
