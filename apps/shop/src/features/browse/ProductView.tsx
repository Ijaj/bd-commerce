'use client';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { Icon } from '~/components/Icon';
import { Price } from '~/components/Price';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { notifyCartAdded } from '~/features/cart/events';
import { Gallery } from '~/features/product/Gallery';
import { Options } from '~/features/product/Options';
import s from '~/features/product/product.module.css';
import { FlashBox } from '~/features/promotions/FlashBox';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { addToCart } from './cart-actions';
import { MinusIcon, PlusIcon } from './icons';
import { canOrder, initialSelection, maxQty, type Selection, variantFor } from './logic';
import type { ProductDetail } from './types';

const LOW_STOCK = 5;
/** Where "Buy now" / "Pre-order now" go after the item is in the cart. */
const BUY_NOW_PATH = '/cart';
const ADDED_MS = 1800;

/**
 * Product page shell (client): breadcrumb, gallery + purchase column, then the server-rendered `below` blocks,
 * and the sticky buy bar on phones. One client component so choosing a variant can switch the gallery image,
 * the price, the stock hint and the buy bar together.
 */
export function ProductView({
  product: p,
  lang,
  crumbs,
  header,
  delivery,
  coupons,
  assurance,
  share,
  below,
  preorderDate,
}: {
  product: ProductDetail;
  lang: Lang;
  crumbs: ReactNode;
  /** Brand row, title, meta, short text, tags (server-rendered). */
  header: ReactNode;
  delivery: ReactNode;
  coupons: ReactNode;
  assurance: ReactNode;
  share: ReactNode;
  /** Details accordions, video, similar and recently viewed (server-rendered). */
  below: ReactNode;
  preorderDate: string | null;
}) {
  const d = dict(lang).browse;
  const t = dict(lang).v2.product;
  const [sel, setSel] = useState<Selection>(() => initialSelection(p));
  const variant = useMemo(() => variantFor(p.variants, sel, p.options), [p, sel]);
  const orderable = canOrder(variant, p);
  const cap = maxQty(variant, p);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [busy, setBusy] = useState<null | 'add' | 'buy'>(null);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setQty((q) => Math.min(q, cap)), [cap]);
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setDone(false), ADDED_MS);
    return () => clearTimeout(id);
  }, [done]);

  // variant-aware gallery: jump to the first image tagged with the chosen variant
  const variantId = variant?.id;
  useEffect(() => {
    if (!variantId) return;
    const i = p.images.findIndex((im) => im.variantId === variantId);
    if (i >= 0) setImg(i);
  }, [variantId, p.images]);

  const title = pick(lang, p.titleEn, p.titleBn);
  const showBar = !p.isUpcoming;
  // the bottom nav steps aside while the buy bar is up (brief §4.9)
  useEffect(() => {
    if (!showBar) return;
    document.body.dataset.bdcSticky = '1';
    return () => {
      delete document.body.dataset.bdcSticky;
    };
  }, [showBar]);

  async function submit(kind: 'add' | 'buy') {
    if (!variant || busy) return;
    setBusy(kind);
    setError(null);
    const r = await addToCart(variant.id, qty, cap);
    setBusy(null);
    if (!r.ok) {
      if (r.flashRemaining !== undefined) {
        setError(
          r.flashRemaining > 0
            ? fmt(dict(lang).promos.cart.flashLimit, { n: localizeDigits(r.flashRemaining, lang) })
            : dict(lang).promos.cart.flashLimitNone,
        );
        return;
      }
      setError(d.cartFailed);
      return;
    }
    notifyCartAdded({ qty, title });
    if (kind === 'buy') {
      window.location.assign(href(lang, BUY_NOW_PATH));
      return;
    }
    setDone(true);
  }

  const price = variant ?? p.variants.find((v) => v.isActive) ?? null;

  let stock: { cls: string; text: string };
  if (p.isUpcoming) stock = { cls: s.stockPre ?? '', text: d.upcomingStock };
  else if (!variant) stock = { cls: s.stockOut ?? '', text: d.unavailable };
  else if (p.isPreorder)
    stock = {
      cls: s.stockPre ?? '',
      text: preorderDate ? fmt(d.preorderExpected, { date: preorderDate }) : d.preorderStock,
    };
  else if (variant.available <= 0) stock = { cls: s.stockOut ?? '', text: d.outOfStock };
  else if (variant.available <= LOW_STOCK)
    stock = {
      cls: '',
      text: fmt(d.onlyLeft, { n: localizeDigits(variant.available, lang) }),
    };
  else stock = { cls: s.stockOk ?? '', text: d.inStockNow };

  const b = p.badges;
  const c = dict(lang).common;
  const badges = (
    <>
      {price?.discountPct ? (
        <span className="bdc-badge bdc-badge--sale">
          -{localizeDigits(price.discountPct, lang)}%
        </span>
      ) : null}
      {price?.flash ? (
        <span className="bdc-badge bdc-badge--flash">
          <Icon name="bolt" size={12} />
          {dict(lang).promos.flash.short}
        </span>
      ) : null}
      {b.isNew ? <span className="bdc-badge bdc-badge--new">{c.new}</span> : null}
      {p.isPreorder ? <span className="bdc-badge bdc-badge--pre">{c.preorder}</span> : null}
      {p.isUpcoming ? <span className="bdc-badge bdc-badge--up">{c.upcoming}</span> : null}
    </>
  );

  const addLabel = done ? t.added : d.addToCart;
  const addIcon = <Icon name={done ? 'check' : 'cart'} size={18} className="bdc-ic" />;
  const doneCls = done ? s.ctaDone : '';

  return (
    <div className={s.root}>
      <div className={`bdc-wrap ${s.wrap}`}>
        <div className={s.crumbs}>{crumbs}</div>

        <div className={s.pdp}>
          <Gallery
            images={p.images}
            title={title}
            seed={p.slug}
            lang={lang}
            index={img}
            onIndex={setImg}
            badges={badges}
          />

          <div className={s.info}>
            {header}

            {price ? (
              <div className={s.pricecard}>
                {price.flash ? <FlashBox flash={price.flash} lang={lang} /> : null}
                <Price
                  lang={lang}
                  size="lg"
                  showSave
                  priceP={price.priceP}
                  compareAtP={price.compareAtP}
                  discountPct={price.discountPct}
                />
                <p className={s.vat}>{t.vatNote}</p>
              </div>
            ) : null}

            <Options product={p} lang={lang} sel={sel} onSelect={setSel} />

            <p className={`${s.stockhint} ${stock.cls}`} role="status">
              <i />
              {stock.text}
            </p>

            {p.isUpcoming ? (
              <div className={s.note}>
                <div className={s.noteRow}>
                  <p>{d.upcomingNote}</p>
                  <WishlistHeart productId={p.id} lang={lang} size="lg" />
                </div>
              </div>
            ) : (
              <>
                {p.isPreorder ? <p className={s.note}>{d.preorderNote}</p> : null}
                {orderable ? (
                  <div className={s.opt}>
                    <p className={s.optH} id="qty-l">
                      <span>{d.qty}</span>
                    </p>
                    <div className={s.buy}>
                      <div className={s.step} role="group" aria-labelledby="qty-l">
                        <button
                          type="button"
                          aria-label={d.qtyDec}
                          disabled={qty <= 1}
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                        >
                          <MinusIcon />
                        </button>
                        <output aria-live="polite">{localizeDigits(qty, lang)}</output>
                        <button
                          type="button"
                          aria-label={d.qtyInc}
                          disabled={qty >= cap}
                          onClick={() => setQty((q) => Math.min(cap, q + 1))}
                        >
                          <PlusIcon />
                        </button>
                      </div>
                      {p.isPreorder ? (
                        <button
                          type="button"
                          className={`bdc-btn bdc-btn--primary bdc-btn--lg ${s.buyDesk}`}
                          disabled={busy !== null}
                          onClick={() => submit('buy')}
                        >
                          {d.preorderNow}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className={`bdc-btn bdc-btn--soft bdc-btn--lg ${s.cta} ${doneCls} ${s.buyDesk}`}
                            disabled={busy !== null}
                            onClick={() => submit('add')}
                          >
                            {addIcon}
                            {addLabel}
                          </button>
                          <button
                            type="button"
                            className={`bdc-btn bdc-btn--primary bdc-btn--lg ${s.buyDesk}`}
                            disabled={busy !== null}
                            onClick={() => submit('buy')}
                          >
                            {d.buyNow}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <button type="button" className="bdc-btn bdc-btn--primary bdc-btn--lg" disabled>
                    {d.outOfStock}
                  </button>
                )}
                {error ? (
                  <p className={s.err} role="alert">
                    {error}
                  </p>
                ) : null}
              </>
            )}

            {delivery}
            {coupons}
            {assurance}

            <div className={s.shareRow}>
              {share}
              {variant ? (
                <p className={s.sku}>
                  {d.sku}: {variant.sku}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {below}
      </div>

      {showBar ? (
        <div className={s.buybar} role="group" aria-label={t.buyBar}>
          {price ? (
            <span className={s.buybarPrice}>
              <span className={s.buybarNow}>{formatPrice(price.priceP, lang)}</span>
              {price.compareAtP && price.compareAtP > price.priceP ? (
                <s className={s.buybarWas}>{formatPrice(price.compareAtP, lang)}</s>
              ) : null}
            </span>
          ) : (
            <span />
          )}
          {!orderable ? (
            <button
              type="button"
              className="bdc-btn bdc-btn--primary"
              disabled
              style={{ gridColumn: 'span 2' }}
            >
              {d.outOfStock}
            </button>
          ) : p.isPreorder ? (
            <button
              type="button"
              className="bdc-btn bdc-btn--primary"
              style={{ gridColumn: 'span 2' }}
              disabled={busy !== null}
              onClick={() => submit('buy')}
            >
              {d.preorderNow}
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`bdc-btn bdc-btn--soft ${s.cta} ${doneCls}`}
                disabled={busy !== null}
                onClick={() => submit('add')}
              >
                {addIcon}
                {addLabel}
              </button>
              <button
                type="button"
                className="bdc-btn bdc-btn--primary"
                disabled={busy !== null}
                onClick={() => submit('buy')}
              >
                {d.buyNow}
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
