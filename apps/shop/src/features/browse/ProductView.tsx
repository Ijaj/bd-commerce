'use client';
import Link from 'next/link';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Price } from '~/components/Price';
import { Button, cx, Icon, QtyStepper } from '~/components/ui';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { FlashBox } from '~/features/promotions/FlashBox';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { addToCart } from './cart-actions';
import { DeliveryCard } from './DeliveryCard';
import { Gallery, type GalleryBadge } from './Gallery';
import { canOrder, initialSelection, maxQty, type Selection, variantFor } from './logic';
import { OptionPicker } from './OptionPicker';
import s from './Product.module.css';
import type { ProductDetail } from './types';

const LOW_STOCK = 5;
/** Where "Buy now" / "Pre-order now" go after the item is in the cart. */
const BUY_NOW_PATH = '/cart';

/**
 * Top of the product page: gallery + purchase box in one client component so choosing a variant
 * can switch the gallery image. The server-rendered `header` (brand, title, rating) sits above the price.
 */
export function ProductView({
  product: p,
  lang,
  header,
  extra,
  preorderDate,
}: {
  product: ProductDetail;
  lang: Lang;
  header: ReactNode;
  /** Server-rendered blocks under the delivery card (coupons, assurance, share). */
  extra?: ReactNode;
  preorderDate: string | null;
}) {
  const d = dict(lang).browse;
  const c = dict(lang).common;
  const [sel, setSel] = useState<Selection>(() => initialSelection(p));
  const variant = useMemo(() => variantFor(p.variants, sel, p.options), [p, sel]);
  const orderable = canOrder(variant, p);
  const cap = maxQty(variant, p);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [busy, setBusy] = useState<null | 'add' | 'buy'>(null);
  const [msg, setMsg] = useState<{ text: string; err: boolean } | null>(null);
  const [added, setAdded] = useState(false);
  const [barOn, setBarOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const buyRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => setQty((q) => Math.min(q, cap)), [cap]);

  // Sticky buy bar (phones): shown once the in-page buttons have scrolled out of view.
  useEffect(() => {
    const el = buyRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) =>
      setBarOn(!!e && !e.isIntersecting && e.boundingClientRect.top < 0),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // variant-aware gallery: jump to the first image tagged with the chosen variant
  const variantId = variant?.id;
  useEffect(() => {
    if (!variantId) return;
    const i = p.images.findIndex((im) => im.variantId === variantId);
    if (i >= 0) setImg(i);
  }, [variantId, p.images]);

  const say = (text: string, err = false) => {
    setMsg({ text, err });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 4000);
  };

  async function submit(kind: 'add' | 'buy') {
    if (!variant || busy) return;
    setBusy(kind);
    const r = await addToCart(variant.id, qty, cap);
    setBusy(null);
    if (!r.ok) {
      if (r.flashRemaining !== undefined) {
        say(
          r.flashRemaining > 0
            ? fmt(dict(lang).promos.cart.flashLimit, { n: localizeDigits(r.flashRemaining, lang) })
            : dict(lang).promos.cart.flashLimitNone,
          true,
        );
        return;
      }
      say(d.cartFailed, true);
      return;
    }
    if (kind === 'buy') {
      window.location.assign(href(lang, BUY_NOW_PATH));
      return;
    }
    say(d.addedToCart);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  const title = pick(lang, p.titleEn, p.titleBn);
  const price = variant ?? p.variants.find((v) => v.isActive) ?? null;
  const save =
    price?.compareAtP && price.compareAtP > price.priceP ? price.compareAtP - price.priceP : 0;

  let stock: { tone: 'in' | 'low' | 'out' | 'pre'; text: string };
  if (p.isUpcoming) stock = { tone: 'pre', text: d.upcomingStock };
  else if (!variant) stock = { tone: 'out', text: d.unavailable };
  else if (p.isPreorder)
    stock = {
      tone: 'pre',
      text: preorderDate ? fmt(d.preorderExpected, { date: preorderDate }) : d.preorderStock,
    };
  else if (variant.available <= 0) stock = { tone: 'out', text: d.outOfStock };
  else if (variant.available <= LOW_STOCK)
    stock = { tone: 'low', text: fmt(d.onlyLeft, { n: localizeDigits(variant.available, lang) }) };
  else stock = { tone: 'in', text: d.inStockNow };

  const b = p.badges;
  const badges: GalleryBadge[] = [
    price?.discountPct && save > 0
      ? { key: 'off', tone: 'sale', label: `-${localizeDigits(price.discountPct, lang)}%` }
      : null,
    price?.flash ? { key: 'flash', tone: 'flash', label: dict(lang).promos.flash.badge } : null,
    b.isNew ? { key: 'new', tone: 'new', label: c.new } : null,
    p.isPreorder ? { key: 'pre', tone: 'pre', label: c.preorder } : null,
    p.isUpcoming ? { key: 'up', tone: 'up', label: c.upcoming } : null,
  ].filter((x): x is GalleryBadge => x !== null);

  const addLabel = added ? d.addedShort : d.addToCart;
  const buyButtons = (size: 'md' | 'lg') =>
    !orderable ? (
      <Button variant="primary" size={size} disabled>
        {d.outOfStock}
      </Button>
    ) : p.isPreorder ? (
      <Button variant="primary" size={size} loading={busy !== null} onClick={() => submit('buy')}>
        {d.preorderNow}
      </Button>
    ) : (
      <>
        <Button
          variant="soft"
          size={size}
          disabled={busy !== null}
          iconLeft={<Icon name={added ? 'check' : 'cartPlus'} size={18} />}
          onClick={() => submit('add')}
        >
          {addLabel}
        </Button>
        <Button
          variant="primary"
          size={size}
          disabled={busy !== null}
          onClick={() => submit('buy')}
        >
          {d.buyNow}
        </Button>
      </>
    );

  return (
    <div className={s.pdp}>
      <Gallery
        images={p.images}
        index={img}
        onIndex={setImg}
        title={title}
        badges={badges}
        lang={lang}
        labels={{
          gallery: d.gallery,
          imageN: d.imageN,
          showImage: d.showImage,
        }}
      />

      <div className={s.info}>
        {header}

        {price ? (
          <div className={s.pricecard}>
            {price.flash ? <FlashBox flash={price.flash} lang={lang} /> : null}
            <Price
              lang={lang}
              size="lg"
              priceP={price.priceP}
              compareAtP={price.compareAtP}
              discountPct={price.discountPct}
            />
            {save > 0 ? (
              <p className={s.save}>{fmt(d.save, { amt: formatPrice(save, lang) })}</p>
            ) : null}
          </div>
        ) : null}

        <OptionPicker product={p} sel={sel} onSelect={setSel} lang={lang} />

        <p className={cx(s.stock, s[`stock_${stock.tone}`])} role="status">
          <i aria-hidden="true" />
          {stock.text}
        </p>

        {p.isUpcoming ? (
          <div className={s.note}>
            <p>{d.upcomingNote}</p>
          </div>
        ) : (
          <>
            {p.isPreorder ? <p className={s.note}>{d.preorderNote}</p> : null}
            <div className={s.opt}>
              {orderable ? (
                <div className={s.optHead}>
                  <span>{d.qty}</span>
                </div>
              ) : null}
              <div className={s.buy} ref={buyRef}>
                {orderable ? (
                  <QtyStepper value={qty} onChange={setQty} min={1} max={cap} lang={lang} />
                ) : null}
                {buyButtons('lg')}
              </div>
              <p className={cx(s.msg, msg?.err && s.msgErr)} role="status">
                {msg ? (
                  <>
                    {msg.text}
                    {!msg.err ? (
                      <>
                        {' '}
                        <Link href={href(lang, '/cart')} className={s.msgLink}>
                          {d.viewCart}
                        </Link>
                      </>
                    ) : null}
                  </>
                ) : null}
              </p>
            </div>
          </>
        )}

        <DeliveryCard lang={lang} />
        {extra}
        {variant ? (
          <p className={s.sku}>
            {d.sku}: {variant.sku}
          </p>
        ) : null}
      </div>

      {!p.isUpcoming ? (
        <div className={cx(s.buybar, barOn && s.buybarOn)} inert={!barOn}>
          <WishlistHeart productId={p.id} lang={lang} large />
          {buyButtons('md')}
        </div>
      ) : null}
    </div>
  );
}
