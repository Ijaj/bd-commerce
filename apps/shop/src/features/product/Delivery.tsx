import { Icon } from '~/components/Icon';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import { deliverySummary } from '~/lib/site';
import type { DeliveryZoneSummary, SiteStatus } from '~/lib/types';
import s from './product.module.css';

const MAX_ZONES = 3;

function days(z: Pick<DeliveryZoneSummary, 'etaMinDays' | 'etaMaxDays'>, lang: Lang) {
  const t = dict(lang).v2.product;
  const min = localizeDigits(z.etaMinDays, lang);
  if (z.etaMinDays === z.etaMaxDays) return fmt(t.deliveryDaysSame, { n: min });
  return fmt(t.deliveryDays, { min, max: localizeDigits(z.etaMaxDays, lang) });
}

/** Delivery block: up to 3 zones from `/public/site` (name, fee, time) + the free-delivery line; static copy without zones. */
export function Delivery({ lang, site }: { lang: Lang; site: SiteStatus | null }) {
  const t = dict(lang).v2.product;
  const sum = deliverySummary(site);
  const zones = sum?.zones.slice(0, MAX_ZONES) ?? [];
  return (
    <section className={s.delivery} aria-label={t.deliveryTitle}>
      <h2 className={s.deliveryHead}>
        <Icon name="truck" size={18} />
        {t.deliveryTitle}
      </h2>
      <ul className={s.deliveryRows}>
        {sum ? (
          <>
            {zones.map((z) => (
              <li key={z.id} className={`${s.deliveryRow} ${z.isDefault ? s.deliveryGood : ''}`}>
                <Icon name="location" size={18} />
                <div>
                  <b>{pick(lang, z.nameEn, z.nameBn)}</b>
                  <span>
                    {fmt(t.deliveryRow, {
                      charge: z.chargeP === 0 ? t.free : formatPrice(z.chargeP, lang),
                      days: days(z, lang),
                    })}
                  </span>
                </div>
              </li>
            ))}
            {sum.freeAboveP !== null && sum.freeAboveP > 0 ? (
              <li className={`${s.deliveryRow} ${s.deliveryGood}`}>
                <Icon name="package" size={18} />
                <div>
                  <b>{fmt(t.deliveryFreeOver, { amt: formatPrice(sum.freeAboveP, lang) })}</b>
                  <span>{t.deliveryFreeOverSub}</span>
                </div>
              </li>
            ) : null}
          </>
        ) : (
          <li className={`${s.deliveryRow} ${s.deliveryGood}`}>
            <Icon name="truck" size={18} />
            <div>
              <b>{t.deliveryStatic}</b>
              <span>{t.deliveryStaticSub}</span>
            </div>
          </li>
        )}
      </ul>
    </section>
  );
}
