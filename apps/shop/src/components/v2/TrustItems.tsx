import { Icon, type IconName } from '~/components/Icon';
import { dict, fmt, type Lang } from '~/i18n';
import { formatPrice, localizeDigits } from '~/lib/format';
import { deliverySummary } from '~/lib/site';
import type { SiteStatus } from '~/lib/types';
import s from './TrustItems.module.css';

/**
 * The 4 assurances (COD, delivery, returns, genuine). `strip`: cards (home), `row`: compact tiles (product page,
 * cart), `list`: plain vertical list that inherits colour (footer). The delivery line uses the live
 * delivery summary from `/public/site` when present, static copy otherwise.
 */
export function TrustItems({
  lang,
  site,
  layout,
}: {
  lang: Lang;
  site: SiteStatus | null;
  layout: 'strip' | 'row' | 'list';
}) {
  const t = dict(lang).v2.card.trust;
  const d = deliverySummary(site);
  const delivery = d
    ? fmt(t.fastFrom, {
        charge: formatPrice(d.minChargeP, lang),
        min: localizeDigits(d.minDays, lang),
        max: localizeDigits(d.maxDays, lang),
      })
    : t.fastDefault;
  const items: { icon: IconName; t: string; s: string }[] = [
    { icon: 'cod', t: t.cod, s: t.codSub },
    { icon: 'truck', t: t.fast, s: delivery },
    { icon: 'return', t: t.returns, s: t.returnsSub },
    { icon: 'shield', t: t.genuine, s: t.genuineSub },
  ];

  if (layout === 'row') {
    return (
      <ul className={`bdc-assure ${s.reset}`} data-layout="row">
        {items.map((x) => (
          <li key={x.icon} className="bdc-assure__item">
            <Icon name={x.icon} size={20} className="bdc-ic" />
            <span>
              <b>{x.t}</b>
              {x.s}
            </span>
          </li>
        ))}
      </ul>
    );
  }
  if (layout === 'list') {
    return (
      <ul className={s.list} data-layout="list">
        {items.map((x) => (
          <li key={x.icon} className={s.listItem}>
            <Icon name={x.icon} size={20} />
            <span>
              <b>{x.t}</b>
              <span className={s.sub}>{x.s}</span>
            </span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={`bdc-trust ${s.reset} ${s.strip}`} data-layout="strip">
      {items.map((x) => (
        <li key={x.icon} className="bdc-trust__item">
          <span className="bdc-trust__icon">
            <Icon name={x.icon} size={20} />
          </span>
          <span>
            <span className="bdc-trust__t">{x.t}</span>
            <span className={`bdc-trust__s ${s.block}`}>{x.s}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
