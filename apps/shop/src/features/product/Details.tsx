import { Icon } from '~/components/Icon';
import { dict, type Lang, pick } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import type { ProductDetail } from '../browse/types';
import s from './product.module.css';

/**
 * Description / Specifications / Warranty as native accordions (no JS, first one open).
 * The description HTML is sanitized by the API (allow-list) before it is stored/served.
 */
export function Details({ product: p, lang }: { product: ProductDetail; lang: Lang }) {
  const b = dict(lang).browse;
  const html = pick(lang, p.descriptionHtmlEn ?? '', p.descriptionHtmlBn);
  const warranty = pick(lang, p.warrantyEn ?? '', p.warrantyBn);
  const dims =
    p.lengthMm && p.widthMm && p.heightMm
      ? `${[p.lengthMm, p.widthMm, p.heightMm].map((n) => localizeDigits(n, lang)).join(' × ')} ${b.mm}`
      : null;
  const hasSpecs = p.specs.length > 0 || !!warranty || !!dims;

  const items: { id: string; title: string; body: React.ReactNode }[] = [];
  if (html) {
    items.push({
      id: 'desc',
      title: b.description,
      // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized server-side
      body: <div className={s.prose} dangerouslySetInnerHTML={{ __html: html }} />,
    });
  }
  if (hasSpecs) {
    items.push({
      id: 'spec',
      title: b.specs,
      body: (
        <table className={s.specs}>
          <tbody>
            {p.specs.map((x) => (
              <tr key={x.nameEn}>
                <th scope="row">{pick(lang, x.nameEn, x.nameBn)}</th>
                <td>
                  {pick(lang, x.valueEn, x.valueBn)}
                  {x.unit ? ` ${x.unit}` : ''}
                </td>
              </tr>
            ))}
            {warranty ? (
              <tr>
                <th scope="row">{b.warranty}</th>
                <td>{warranty}</td>
              </tr>
            ) : null}
            {dims ? (
              <tr>
                <th scope="row">{b.dims}</th>
                <td>{dims}</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      ),
    });
  }
  if (items.length === 0) return null;
  return (
    <section className={s.details} aria-label={dict(lang).v2.product.moreAbout}>
      <div className={s.acc}>
        {items.map((it, i) => (
          <details key={it.id} className={s.accItem} open={i === 0}>
            <summary className={s.accBtn}>
              {it.title}
              <Icon name="chevron-down" size={20} />
            </summary>
            <div className={s.panel}>{it.body}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
