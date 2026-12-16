import { Icon } from '~/components/Icon';
import { ProductCard } from '~/components/ProductCard';
import { Countdown } from '~/components/v2/Countdown';
import { HScroll } from '~/components/v2/HScroll';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { dict, type Lang, pick } from '~/i18n';
import s from './offers.module.css';
import type { FlashSale } from './types';

/** One flash sale as a deep panel: name, LIVE dot + countdown (to end, or to start), flash cards. */
export function FlashSaleBlock({
  sale,
  lang,
  upcoming = false,
  max,
}: {
  sale: FlashSale;
  lang: Lang;
  upcoming?: boolean;
  max?: number;
}) {
  const t = dict(lang).promos;
  const v = dict(lang).v2.listing;
  const name = pick(lang, sale.nameEn, sale.nameBn);
  const items = max ? sale.items.slice(0, max) : sale.items;
  return (
    <section className={s.flash} aria-label={name}>
      <div className={s.fhead}>
        <div className={s.ftitle}>
          <h2 className={s.fh2}>
            <Icon name="bolt" size={24} />
            {name}
          </h2>
          {upcoming ? null : (
            <span className="bdc-live">
              <span className="bdc-live__dot" />
              {v.flashLive}
            </span>
          )}
        </div>
        <div className={s.timer}>
          <span>{upcoming ? v.startsIn : v.endsIn}</span>
          <Countdown endsAt={upcoming ? sale.startsAt : sale.endsAt} lang={lang} size="lg" />
        </div>
      </div>
      <div className={s.frow}>
        <HScroll ariaLabel={name} lang={lang} itemWidth="card">
          {items.map((it) => (
            <ProductCard
              key={it.variantId}
              product={it.productCard}
              lang={lang}
              sizes="(max-width: 767px) 44vw, 200px"
              flash={upcoming ? null : { remaining: it.remaining, qtyLimit: it.qtyLimit }}
              heart={<WishlistHeart productId={it.productCard.id} lang={lang} />}
            />
          ))}
        </HScroll>
      </div>
      {upcoming ? null : <span className="bdc-sr">{t.offers.flashTitle}</span>}
    </section>
  );
}
