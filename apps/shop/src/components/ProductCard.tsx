import Link from 'next/link';
import type { ReactNode } from 'react';
import { FlashTag } from '~/features/promotions/FlashTag';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatCompact, localizeDigits } from '~/lib/format';
import type { ProductCard as ProductCardData } from '~/lib/types';
import { Icon } from './Icon';
import { Img, tintFor } from './Img';
import { Price } from './Price';
import s from './ProductCard.module.css';
import { StockBar } from './v2/StockBar';

const SIZES = '(max-width: 767px) 50vw, (max-width: 1099px) 33vw, 220px';
const SIZES_LIST = '132px';

/**
 * Product card (doc 02, Q12; shop-v2 board "Product card"): image (tinted glyph placeholder when none),
 * badges (discount, flash, new, pre-order, up-coming), heart slot, 2-line title, "N sold", price with
 * struck old price. No add-to-cart (cards carry no variant id) and no rating (no review data).
 * Whole card links to the product page (stretched title link; the heart sits above it).
 * `variant`: "grid" (default), "list" (row, listing list view), "compact" (recently viewed, suggestions).
 * `flash`: live flash-sale allowance, shows the Flash badge + claimed bar.
 * `priority` marks above-the-fold images as eager.
 */
export function ProductCard({
  product: p,
  lang,
  priority = false,
  heart,
  sizes,
  variant = 'grid',
  flash = null,
}: {
  product: ProductCardData;
  lang: Lang;
  priority?: boolean;
  heart?: ReactNode;
  sizes?: string;
  variant?: 'grid' | 'compact' | 'list';
  flash?: { remaining: number; qtyLimit: number } | null;
}) {
  const d = dict(lang).common;
  const t = dict(lang).v2.card;
  const title = pick(lang, p.titleEn, p.titleBn);
  const url = href(lang, `/p/${p.slug}`);
  const b = p.badges;
  const tint = tintFor(p.id || p.slug);
  const onSale = p.compareAtP != null && p.compareAtP > p.priceP;

  if (variant === 'compact') {
    return (
      <article className={`${s.mini} ${b.outOfStock ? s.oos : ''}`}>
        <div className={s.miniMedia}>
          <Link href={url} tabIndex={-1} aria-hidden="true" className={s.fill}>
            <Img
              image={p.image}
              alt=""
              sizes={sizes ?? '(max-width: 767px) 28vw, 120px'}
              priority={priority}
              className={s.img}
              tint={tint}
            />
          </Link>
          {b.outOfStock ? <span className={s.oosLabel}>{d.outOfStock}</span> : null}
        </div>
        <Link className={s.miniName} href={url} title={title}>
          {title}
        </Link>
        <Price
          lang={lang}
          priceP={p.priceP}
          compareAtP={p.compareAtP}
          discountPct={null}
          size="sm"
        />
      </article>
    );
  }

  const badges = [
    b.isPreorder ? { cls: 'bdc-badge--pre', label: d.preorder } : null,
    b.isUpcoming ? { cls: 'bdc-badge--up', label: d.upcoming } : null,
    b.isNew && !b.outOfStock && !b.isPreorder && !b.isUpcoming
      ? { cls: 'bdc-badge--new', label: d.new }
      : null,
  ].filter((x): x is { cls: string; label: string } => x !== null);
  const showDiscount = onSale && !!p.discountPct && !b.outOfStock && !b.isUpcoming;
  const list = variant === 'list';

  return (
    <article className={`${s.card} ${list ? s.row : ''} ${b.outOfStock ? s.oos : ''}`}>
      <div className={s.media}>
        <Link className={s.fill} href={url} tabIndex={-1} aria-hidden="true">
          <Img
            image={p.image}
            alt=""
            sizes={sizes ?? (list ? SIZES_LIST : SIZES)}
            priority={priority}
            className={s.img}
            tint={tint}
          />
        </Link>
        {!b.outOfStock ? (
          <span className={s.badges}>
            {showDiscount ? (
              <span className="bdc-badge bdc-badge--sale">
                -{localizeDigits(p.discountPct ?? 0, lang)}%
              </span>
            ) : null}
            {flash ? (
              <span className="bdc-badge bdc-badge--flash">
                <Icon name="bolt" className="bdc-ic" />
                {t.flash}
              </span>
            ) : null}
            {badges.map((x) => (
              <span key={x.label} className={`bdc-badge ${x.cls}`}>
                {x.label}
              </span>
            ))}
          </span>
        ) : null}
        {b.outOfStock ? <span className={s.oosLabel}>{d.outOfStock}</span> : null}
        {heart ? <div className={s.heart}>{heart}</div> : null}
      </div>
      <div className={s.body}>
        <h3 className={s.title}>
          <Link href={url} title={title}>
            {title}
          </Link>
        </h3>
        {b.outOfStock ? <span className="bdc-sr">{d.outOfStock}</span> : null}
        {!b.isUpcoming && p.soldCount > 0 ? (
          <div className={s.meta}>
            <span>
              {formatCompact(p.soldCount, lang)} {d.sold}
            </span>
          </div>
        ) : (
          <div className={s.meta} />
        )}
        <div className={s.foot}>
          <Price lang={lang} priceP={p.priceP} compareAtP={p.compareAtP} discountPct={null} />
          {flash ? (
            <StockBar
              remaining={flash.remaining}
              total={flash.qtyLimit}
              claimedPct={p.flashClaimedPct ?? null}
              lang={lang}
              size="sm"
            />
          ) : p.flashEndsAt ? (
            <>
              <FlashTag endsAt={p.flashEndsAt} lang={lang} />
              {p.flashClaimedPct != null ? (
                <StockBar claimedPct={p.flashClaimedPct} lang={lang} size="sm" />
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}
