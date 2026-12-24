import Link from 'next/link';
import type { ReactNode } from 'react';
import { FlashTag } from '~/features/promotions/FlashTag';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatCompact, formatRating, localizeDigits } from '~/lib/format';
import type { ProductCard as ProductCardData } from '~/lib/types';
import { Img } from './Img';
import { Price } from './Price';
import s from './ProductCard.module.css';
import { Badge } from './ui/Chips';
import { cx } from './ui/cx';
import { Icon } from './ui/Icon';

const SIZES = '(max-width: 640px) 50vw, (max-width: 1023px) 25vw, 220px';

/**
 * Product card (v2): square image with hover zoom, badges (-N% / New / Pre-order / Up-coming), optional heart
 * slot top-right, title (the whole card is one link), price, rating and "N sold" (only when real, > 0),
 * flash countdown line while a flash price is live. Out of stock greys the image and shows a label.
 * `heart` is a slot for the wishlist button; `priority` marks above-the-fold images as eager.
 */
export function ProductCard({
  product: p,
  lang,
  priority = false,
  heart,
  sizes = SIZES,
}: {
  product: ProductCardData;
  lang: Lang;
  priority?: boolean;
  heart?: ReactNode;
  sizes?: string;
}) {
  const d = dict(lang).common;
  const title = pick(lang, p.titleEn, p.titleBn);
  const url = href(lang, `/p/${p.slug}`);
  const b = p.badges;
  const oos = b.outOfStock;
  const showMeta = !b.isUpcoming && (p.ratingCount > 0 || p.soldCount > 0);

  return (
    <article className={cx(s.card, oos && s.isOos)}>
      <Link className={s.media} href={url} tabIndex={-1} aria-hidden="true">
        <Img image={p.image} alt="" sizes={sizes} priority={priority} className={s.img} />
        {!oos ? (
          <span className={s.badges}>
            {p.discountPct && p.compareAtP != null && p.compareAtP > p.priceP ? (
              <Badge tone="sale">-{localizeDigits(p.discountPct, lang)}%</Badge>
            ) : null}
            {b.isNew ? <Badge tone="new">{d.new}</Badge> : null}
            {b.isPreorder ? <Badge tone="pre">{d.preorder}</Badge> : null}
            {b.isUpcoming ? <Badge tone="up">{d.upcoming}</Badge> : null}
          </span>
        ) : (
          <span className={s.oosLabel}>{d.outOfStock}</span>
        )}
      </Link>
      {heart ? <div className={s.heart}>{heart}</div> : null}
      <div className={s.body}>
        <h3 className={s.title}>
          <Link href={url} title={title}>
            {title}
          </Link>
        </h3>
        {oos ? <span className="sr-only">{d.outOfStock}</span> : null}
        {showMeta ? (
          <div className={s.meta}>
            {p.ratingCount > 0 ? (
              <span className={s.rating}>
                <Icon name="star" size={13} />
                {formatRating(p.ratingAvg, lang)}
              </span>
            ) : null}
            {p.soldCount > 0 ? (
              <span>
                {formatCompact(p.soldCount, lang)} {d.sold}
              </span>
            ) : null}
          </div>
        ) : null}
        <div className={s.foot}>
          <Price
            lang={lang}
            priceP={p.priceP}
            compareAtP={p.compareAtP}
            discountPct={p.discountPct}
            showOff={false}
          />
          {p.flashEndsAt ? <FlashTag endsAt={p.flashEndsAt} lang={lang} /> : null}
        </div>
      </div>
    </article>
  );
}
