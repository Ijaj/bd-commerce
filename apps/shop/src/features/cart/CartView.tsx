'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { Img, tintFor } from '~/components/Img';
import { ProductCard } from '~/components/ProductCard';
import { EmptyState } from '~/components/States';
import { HScroll } from '~/components/v2/HScroll';
import { SectionHead } from '~/components/v2/SectionHead';
import { TrustItems } from '~/components/v2/TrustItems';
import { Notice } from '~/features/account/Field';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { CartCoupons } from '~/features/promotions/CartCoupons';
import { FlashTag } from '~/features/promotions/FlashTag';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { deliverySummary } from '~/lib/site';
import type { ProductCard as Card, SiteStatus } from '~/lib/types';
import s from './cart.module.css';
import { QtyStepper } from './QtyStepper';
import { SaveForLater } from './SaveForLater';
import { refreshCart, removeLine, setCart, setQtyResult, useCart } from './store';
import type { Cart, CartLine, CartNotice } from './types';

export type { CartNotice };

/**
 * Cart page body. `initial` is the server-rendered cart (cookies forwarded); the store then
 * takes over so quantity edits update the header badge too. Any line with a problem blocks
 * checkout, because the API refuses to place such an order.
 */
export function CartView({
  lang,
  initial,
  notice,
  site = null,
  similar = [],
}: {
  lang: Lang;
  initial: Cart | null;
  notice?: CartNotice;
  site?: SiteStatus | null;
  /** Similar products of the first cart line (max 8 shown, minus what is already in the cart). */
  similar?: Card[];
}) {
  const d = dict(lang).cart;
  const v = dict(lang).v2.cart;
  const live = useCart();
  const cart = live ?? initial;
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // FLASH_LIMIT: shown on the line that was refused (the API keeps the old quantity).
  const [flashMsg, setFlashMsg] = useState<{ variantId: string; text: string } | null>(null);

  useEffect(() => {
    if (initial) setCart(initial);
    else void refreshCart();
  }, [initial]);

  async function update(variantId: string, qty: number) {
    setBusy(variantId);
    setError(null);
    setFlashMsg(null);
    if (qty <= 0) {
      const next = await removeLine(variantId);
      setBusy(null);
      if (!next) setError(d.updateError);
      return;
    }
    const r = await setQtyResult(variantId, qty);
    setBusy(null);
    if (r.ok) return;
    if (r.code === 'FLASH_LIMIT') {
      const left = typeof r.body?.remaining === 'number' ? r.body.remaining : 0;
      const p = dict(lang).promos.cart;
      setFlashMsg({
        variantId,
        text: left > 0 ? fmt(p.flashLimit, { n: localizeDigits(left, lang) }) : p.flashLimitNone,
      });
      return;
    }
    setError(d.updateError);
  }

  const crumbs = [{ label: dict(lang).common.home, href: href(lang, '/') }, { label: d.title }];
  const ds = deliverySummary(site);

  if (!cart) {
    return (
      <div className={`bdc-wrap ${s.page}`}>
        <Breadcrumb items={crumbs} lang={lang} />
        <h1 className={s.h1}>{d.title}</h1>
        <p role="status" className={s.muted}>
          {d.loading}
        </p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className={`bdc-wrap ${s.page}`}>
        <Breadcrumb items={crumbs} lang={lang} />
        <h1 className={s.h1}>{d.title}</h1>
        {notice ? <Notice kind="error">{d.notice[notice]}</Notice> : null}
        <EmptyState
          lang={lang}
          icon="cart"
          title={d.empty}
          body={d.emptyBody}
          action={
            <Link className="bdc-btn bdc-btn--primary" href={href(lang, '/')}>
              {d.startShopping}
            </Link>
          }
        />
      </div>
    );
  }

  const blocked = cart.items.some((l) => l.problem !== null);
  const countLabel =
    cart.count === 1 ? d.item1 : fmt(d.items, { n: localizeDigits(cart.count, lang) });
  const net = Math.max(cart.subtotalP - cart.discountP, 0);
  const inCart = new Set(cart.items.map((l) => l.productId));
  const suggestions = similar.filter((c) => !inCart.has(c.id)).slice(0, 8);

  return (
    <div className={`bdc-wrap ${s.page}`}>
      <StickyBodyFlag />
      <Breadcrumb items={crumbs} lang={lang} />
      <div className={s.head}>
        <h1 className={s.h1}>{d.title}</h1>
        <span className={s.muted}>{countLabel}</span>
      </div>
      {notice ? <Notice kind="error">{d.notice[notice]}</Notice> : null}
      {error ? <Notice kind="error">{error}</Notice> : null}
      <div className={s.grid}>
        <div className={s.left}>
          <ul className={s.lines} aria-label={d.title}>
            {cart.items.map((l) => (
              <Line
                key={l.variantId}
                line={l}
                lang={lang}
                busy={busy === l.variantId}
                flashMsg={flashMsg?.variantId === l.variantId ? flashMsg.text : null}
                onQty={(q) => update(l.variantId, q)}
              />
            ))}
          </ul>
          <CartCoupons lang={lang} cart={cart} />
        </div>
        <div className={s.side}>
          <aside className={s.summary} aria-labelledby="cart-sum">
            <h2 id="cart-sum" className={s.sumTitle}>
              {d.summary}
            </h2>
            <dl className={s.rows}>
              <div className={s.row}>
                <dt>{d.subtotal}</dt>
                <dd>{formatPrice(cart.subtotalP, lang)}</dd>
              </div>
              {cart.discountP > 0 ? (
                <div className={`${s.row} ${s.saveRow}`}>
                  <dt>{dict(lang).promos.cart.discount}</dt>
                  <dd>−{formatPrice(cart.discountP, lang)}</dd>
                </div>
              ) : null}
              <div className={s.row}>
                <dt>{d.delivery}</dt>
                <dd className={s.muted}>
                  {ds
                    ? fmt(v.deliveryFrom, { amt: formatPrice(ds.minChargeP, lang) })
                    : d.deliveryAtCheckout}
                </dd>
              </div>
              <div className={s.totalRow}>
                <dt>{d.total}</dt>
                <dd>{formatPrice(net, lang)}</dd>
              </div>
            </dl>
            {blocked ? (
              <>
                <button
                  type="button"
                  className="bdc-btn bdc-btn--primary bdc-btn--lg bdc-btn--block"
                  disabled
                >
                  {d.checkout}
                </button>
                <p className={s.blocked} role="alert">
                  {d.blocked}
                </p>
              </>
            ) : (
              <Link
                className="bdc-btn bdc-btn--primary bdc-btn--lg bdc-btn--block"
                href={href(lang, '/checkout')}
              >
                {fmt(d.checkoutN, { n: localizeDigits(cart.count, lang) })}
                <Icon name="arrow-right" size={16} className="bdc-ic bdc-ic--sm" />
              </Link>
            )}
            <p className={s.cod}>
              <Icon name="cod" size={16} className="bdc-ic bdc-ic--sm" /> {d.codNote}
            </p>
          </aside>
          <div className={s.trust}>
            <TrustItems lang={lang} site={site} layout="row" />
          </div>
        </div>
      </div>
      {suggestions.length > 0 ? (
        <section className={s.also} aria-label={d.alsoLike}>
          <SectionHead title={d.alsoLike} id="cart-also-h" />
          <HScroll ariaLabel={d.alsoLike} lang={lang}>
            {suggestions.map((c) => (
              <ProductCard
                key={c.id}
                product={c}
                lang={lang}
                heart={<WishlistHeart productId={c.id} lang={lang} />}
              />
            ))}
          </HScroll>
        </section>
      ) : null}
      <div className={`${s.checkbar} bdc-phone-only`}>
        <span className={s.checkTotal}>
          <span>
            {v.totalBar} · {countLabel}
          </span>
          <b>{formatPrice(net, lang)}</b>
        </span>
        {blocked ? (
          <button type="button" className="bdc-btn bdc-btn--primary bdc-btn--lg" disabled>
            {d.checkout}
          </button>
        ) : (
          <Link className="bdc-btn bdc-btn--primary bdc-btn--lg" href={href(lang, '/checkout')}>
            {v.checkout}
            <Icon name="arrow-right" size={16} className="bdc-ic bdc-ic--sm" />
          </Link>
        )}
      </div>
    </div>
  );
}

/** Tells the bottom nav to hide: this page has its own sticky bar (brief 4.9). */
function StickyBodyFlag() {
  useEffect(() => {
    document.body.dataset.bdcSticky = '1';
    return () => {
      delete document.body.dataset.bdcSticky;
    };
  }, []);
  return null;
}

function problemText(line: CartLine, lang: Lang): string | null {
  const t = dict(lang).cart.problems;
  switch (line.problem) {
    case 'qty_reduced':
      return fmt(t.qty_reduced, { n: localizeDigits(line.available, lang) });
    case null:
      return null;
    default:
      return t[line.problem];
  }
}

function Line({
  line: l,
  lang,
  busy,
  flashMsg,
  onQty,
}: {
  line: CartLine;
  lang: Lang;
  busy: boolean;
  flashMsg: string | null;
  onQty: (qty: number) => void;
}) {
  const d = dict(lang).cart;
  const title = pick(lang, l.titleEn, l.titleBn);
  const options = pick(lang, l.optionsTextEn ?? '', l.optionsTextBn);
  const problem = problemText(l, lang);
  const canChangeQty = l.problem === null || l.problem === 'qty_reduced';
  const onSale = l.compareAtP !== null && l.compareAtP > l.unitPriceP;
  return (
    <li className={`${s.line} ${l.problem ? s.bad : ''}`} aria-busy={busy || undefined}>
      <Link className={s.thumb} href={href(lang, `/p/${l.slug}`)} tabIndex={-1} aria-hidden="true">
        <Img image={l.image} sizes="96px" alt="" tint={tintFor(l.slug)} />
      </Link>
      <div className={s.info}>
        <Link className={s.name} href={href(lang, `/p/${l.slug}`)}>
          {title}
        </Link>
        {options ? <span className={s.opts}>{options}</span> : null}
        <span className={s.unit}>
          {formatPrice(l.unitPriceP, lang)}
          {onSale && l.compareAtP !== null ? (
            <s className={s.was}>{formatPrice(l.compareAtP, lang)}</s>
          ) : null}
        </span>
        {l.flashEndsAt ? <FlashTag endsAt={l.flashEndsAt} lang={lang} /> : null}
        {l.discountP > 0 ? (
          <span className={s.lineDisc}>
            {fmt(dict(lang).promos.cart.lineDiscount, { amt: formatPrice(l.discountP, lang) })}
          </span>
        ) : null}
        {flashMsg ? (
          <span className={s.problem} role="alert">
            {flashMsg}
          </span>
        ) : null}
        {l.priceChanged ? (
          <span className={s.changed}>
            {fmt(d.priceChanged, {
              was: formatPrice(l.priceAtAddP, lang),
              now: formatPrice(l.unitPriceP, lang),
            })}
          </span>
        ) : null}
        {problem ? (
          <span className={s.problem} role="alert">
            {problem}
            {l.problem === 'qty_reduced' && l.maxQty > 0 ? (
              <button type="button" className={s.linkBtn} onClick={() => onQty(l.maxQty)}>
                {fmt(d.setMax, { n: localizeDigits(l.maxQty, lang) })}
              </button>
            ) : null}
          </span>
        ) : null}
      </div>
      <div className={s.buy}>
        {canChangeQty ? (
          <QtyStepper
            lang={lang}
            qty={l.qty}
            max={l.maxQty}
            disabled={busy}
            onChange={onQty}
            label={`${d.qty}: ${title}`}
          />
        ) : (
          <span className={s.qtyFixed}>
            {d.qty}: {localizeDigits(l.qty, lang)}
          </span>
        )}
        <span className={s.lineTotal}>{formatPrice(l.unitPriceP * l.qty, lang)}</span>
        <button type="button" className={s.remove} disabled={busy} onClick={() => onQty(0)}>
          <Icon name="close" size={16} className="bdc-ic bdc-ic--sm" />
          <span>{d.remove}</span>
          <span className="sr-only">: {title}</span>
        </button>
        <SaveForLater line={l} lang={lang} className={s.remove} disabled={busy} />
      </div>
    </li>
  );
}
