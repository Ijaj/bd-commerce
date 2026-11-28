'use client';
import { useEffect } from 'react';
import { Button, CardBox, Crumbs, EmptyPanel, Icon, PageHead } from '~/components/ui';
import { CartCoupons } from '~/features/promotions/CartCoupons';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { Alert } from './Alert';
import s from './cart.module.css';
import { CartLine } from './CartLine';
import { refreshCart, setCart, useCart } from './store';
import type { Cart, CartNotice } from './types';
import { useCartEdit } from './useCartEdit';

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
}: {
  lang: Lang;
  initial: Cart | null;
  notice?: CartNotice;
}) {
  const t = dict(lang);
  const d = t.cart;
  const live = useCart();
  const cart = live ?? initial;
  const { busy, error, flashMsg, update } = useCartEdit(lang);

  useEffect(() => {
    if (initial) setCart(initial);
    else void refreshCart();
  }, [initial]);

  const crumbs = [{ label: t.nav.home, href: href(lang, '/') }, { label: d.title }];

  if (!cart) {
    return (
      <div className={s.page}>
        <Crumbs items={crumbs} label={t.shell.breadcrumb} />
        <PageHead title={d.title} />
        <p role="status" className={s.muted}>
          {d.loading}
        </p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className={s.page}>
        <Crumbs items={crumbs} label={t.shell.breadcrumb} />
        <PageHead title={d.title} />
        {notice ? <Alert kind="error">{d.notice[notice]}</Alert> : null}
        <EmptyPanel
          icon="cart"
          title={d.empty}
          body={d.emptyBody}
          action={
            <Button variant="primary" href={href(lang, '/')}>
              {d.startShopping}
            </Button>
          }
        />
      </div>
    );
  }

  const blocked = cart.items.some((l) => l.problem !== null);
  const countLabel =
    cart.count === 1 ? d.item1 : fmt(d.items, { n: localizeDigits(cart.count, lang) });

  return (
    <div className={s.page}>
      <Crumbs items={crumbs} label={t.shell.breadcrumb} />
      <PageHead
        title={
          <>
            {d.title}
            <span className={s.count}>{countLabel}</span>
          </>
        }
      />
      {notice ? <Alert kind="error">{d.notice[notice]}</Alert> : null}
      {error ? <Alert kind="error">{error}</Alert> : null}
      <div className={s.lay}>
        <div className={s.main}>
          <CardBox pad={false}>
            <ul className={s.lines} aria-label={d.title}>
              {cart.items.map((l) => (
                <CartLine
                  key={l.variantId}
                  line={l}
                  lang={lang}
                  busy={busy === l.variantId}
                  flashMsg={flashMsg?.variantId === l.variantId ? flashMsg.text : null}
                  onQty={(q) => update(l.variantId, q)}
                />
              ))}
            </ul>
          </CardBox>
          <CartCoupons lang={lang} cart={cart} />
        </div>
        <aside className={s.side} aria-labelledby="cart-sum">
          <CardBox pad={false} className={s.summary}>
            <h2 id="cart-sum" className={s.sumTitle}>
              {d.summary}
            </h2>
            <dl className={s.rows}>
              <div className={s.row}>
                <dt>{d.subtotal}</dt>
                <dd>{formatPrice(cart.subtotalP, lang)}</dd>
              </div>
              {cart.discountP > 0 ? (
                <div className={`${s.row} ${s.save}`}>
                  <dt>{t.promos.cart.discount}</dt>
                  <dd>−{formatPrice(cart.discountP, lang)}</dd>
                </div>
              ) : null}
              <div className={s.row}>
                <dt>{d.delivery}</dt>
                <dd className={s.muted}>{d.deliveryAtCheckout}</dd>
              </div>
            </dl>
            <div className={s.cta}>
              <span className={s.ctaTotal}>
                <span>{d.subtotal}</span>
                <b>{formatPrice(cart.subtotalP, lang)}</b>
              </span>
              {blocked ? (
                <Button variant="primary" size="lg" block disabled>
                  {d.checkout}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  block
                  href={href(lang, '/checkout')}
                  iconRight={<Icon name="arrowR" size={16} />}
                >
                  {fmt(d.checkoutN, { n: localizeDigits(cart.count, lang) })}
                </Button>
              )}
            </div>
            {blocked ? (
              <p className={s.blocked} role="alert">
                {d.blocked}
              </p>
            ) : null}
            <p className={s.cod}>
              <Icon name="cash" size={16} /> {d.codNote}
            </p>
          </CardBox>
        </aside>
      </div>
    </div>
  );
}

