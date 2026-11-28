'use client';
import { useEffect } from 'react';
import { Button, Drawer, Icon } from '~/components/ui';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import { Alert } from './Alert';
import s from './CartDrawer.module.css';
import { CartLine } from './CartLine';
import { refreshCart, useCart } from './store';
import { useCartEdit } from './useCartEdit';

/**
 * Cart drawer opened from the header cart button (see HeaderCart). Same lines and edits as the cart
 * page, in a compact layout; any link inside it closes the drawer so the next page is not covered.
 */
export function CartDrawer({
  lang,
  open,
  onClose,
}: {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}) {
  const d = dict(lang).cart;
  const cart = useCart();
  const { busy, error, flashMsg, update } = useCartEdit(lang);

  useEffect(() => {
    if (open) void refreshCart();
  }, [open]);

  const items = cart?.items ?? [];
  const count = cart?.count ?? 0;
  const blocked = items.some((l) => l.problem !== null);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="right"
      lang={lang}
      label={d.title}
      title={fmt(d.drawerTitle, { n: localizeDigits(count, lang) })}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: delegated close for the links inside; links are keyboard-operable themselves */}
      <div
        className={s.body}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) onClose();
        }}
      >
        {error ? (
          <div className={s.msg}>
            <Alert kind="error">{error}</Alert>
          </div>
        ) : null}
        {!cart ? (
          <p className={s.emptyS} role="status" style={{ padding: 'var(--bdc-space-4)' }}>
            {d.loading}
          </p>
        ) : items.length === 0 ? (
          <div className={s.empty}>
            <Icon name="cart" size={40} strokeWidth={1.3} />
            <p className={s.emptyT}>{d.empty}</p>
            <p className={s.emptyS}>{d.emptyBody}</p>
            <Button variant="primary" href={href(lang, '/')}>
              {d.startShopping}
            </Button>
          </div>
        ) : (
          <>
            <ul className={s.lines} aria-label={d.title}>
              {items.map((l) => (
                <CartLine
                  key={l.variantId}
                  line={l}
                  lang={lang}
                  compact
                  busy={busy === l.variantId}
                  flashMsg={flashMsg?.variantId === l.variantId ? flashMsg.text : null}
                  onQty={(q) => update(l.variantId, q)}
                />
              ))}
            </ul>
            <div className={s.foot}>
              <div className={s.row}>
                <span>{d.subtotal}</span>
                <b>{formatPrice(cart.subtotalP, lang)}</b>
              </div>
              {cart.discountP > 0 ? (
                <div className={`${s.row} ${s.save}`}>
                  <span>{dict(lang).promos.cart.discount}</span>
                  <b>−{formatPrice(cart.discountP, lang)}</b>
                </div>
              ) : null}
              <div className={s.row}>
                <span>{d.delivery}</span>
                <span className={s.later}>{d.deliveryAtCheckout}</span>
              </div>
              {blocked ? (
                <p className={s.blocked} role="alert">
                  {d.blocked}
                </p>
              ) : null}
              <div className={s.btns}>
                <Button href={href(lang, '/cart')} variant="outline">
                  {d.viewCart}
                </Button>
                {blocked ? (
                  <Button variant="primary" disabled>
                    {d.checkout}
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    href={href(lang, '/checkout')}
                    iconRight={<Icon name="arrowR" size={16} />}
                  >
                    {d.checkout}
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}
