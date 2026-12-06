'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '~/components/Icon';
import { Img, tintFor } from '~/components/Img';
import { toast } from '~/components/v2/toast';
import { dict, fmt, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice, localizeDigits } from '~/lib/format';
import s from './CartDrawer.module.css';
import { CART_ADDED_EVENT, CART_DRAWER_EVENT, type CartAddedDetail } from './events';
import { QtyStepper } from './QtyStepper';
import { SaveForLater } from './SaveForLater';
import { refreshCart, removeLine, setQty, useCart } from './store';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Slide-in cart (>= 768 px): opens after an add-to-cart and via `openCartDrawer()`.
 * On phones an add shows a toast with a "View cart" action instead. Esc / overlay closes,
 * focus is trapped while open and restored on close.
 */
export function CartDrawer({ lang }: { lang: Lang }) {
  const d = dict(lang);
  const v = d.v2.cart;
  const cart = useCart();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const aside = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    returnTo.current = document.activeElement as HTMLElement | null;
    setMounted(true);
    // next frame so the slide-in transition runs
    requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMounted(false), 280);
  }, []);

  useEffect(() => {
    const onAdded = (e: Event) => {
      const detail = (e as CustomEvent<CartAddedDetail>).detail;
      if (window.matchMedia('(min-width: 768px)').matches) {
        show();
      } else {
        toast({
          tone: 'ok',
          message: detail?.title ? fmt(v.addedToastTitle, { title: detail.title }) : v.addedToast,
          action: { label: v.viewCart, href: href(lang, '/cart') },
        });
      }
    };
    const onOpen = () => show();
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    window.addEventListener(CART_DRAWER_EVENT, onOpen);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, onAdded);
      window.removeEventListener(CART_DRAWER_EVENT, onOpen);
      clearTimeout(timer.current);
    };
  }, [show, lang, v.addedToast, v.addedToastTitle, v.viewCart]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only react to open/close
  useEffect(() => {
    if (!open) return;
    if (!cart) void refreshCart();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      returnTo.current?.focus?.();
    };
  }, [open]);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab' || !aside.current) return;
    const els = [...aside.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null,
    );
    const first = els[0];
    const last = els[els.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  async function update(variantId: string, qty: number) {
    setBusy(variantId);
    if (qty <= 0) await removeLine(variantId);
    else await setQty(variantId, qty);
    setBusy(null);
  }

  if (!mounted) return null;

  const items = cart?.items ?? [];
  const blocked = items.some((l) => l.problem !== null);
  const net = cart ? Math.max(cart.subtotalP - cart.discountP, 0) : 0;

  return (
    <div>
      <div
        className={`bdc-overlay ${open ? 'is-open' : ''}`}
        onClick={close}
        aria-hidden="true"
        data-testid="cart-drawer-overlay"
      />
      <aside
        ref={aside}
        className={`bdc-drawer ${s.drawer} ${open ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={v.drawerTitle}
        data-testid="cart-drawer"
        onKeyDown={onKeyDown}
      >
        <div className="bdc-drawer__head">
          <b className={s.title}>
            {v.drawerTitle}
            {cart && cart.count > 0 ? ` · ${localizeDigits(cart.count, lang)}` : ''}
          </b>
          <button
            ref={closeBtn}
            type="button"
            className="bdc-ibtn"
            aria-label={v.drawerClose}
            onClick={close}
          >
            <Icon name="close" size={22} className="bdc-ic" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className={s.empty}>
            <span className={s.emptyArt} aria-hidden="true">
              <Icon name="cart" size={28} />
            </span>
            <b>{d.cart.empty}</b>
            <span className={s.sub}>{d.cart.emptyBody}</span>
            <Link className="bdc-btn bdc-btn--primary" href={href(lang, '/')} onClick={close}>
              {d.cart.startShopping}
            </Link>
          </div>
        ) : (
          <>
            <ul className={s.lines} aria-label={d.cart.title}>
              {items.map((l) => {
                const title = pick(lang, l.titleEn, l.titleBn);
                const options = pick(lang, l.optionsTextEn ?? '', l.optionsTextBn);
                const canQty = l.problem === null || l.problem === 'qty_reduced';
                return (
                  <li key={l.variantId} className={`${s.line} ${l.problem ? s.bad : ''}`}>
                    <Link
                      className={s.thumb}
                      href={href(lang, `/p/${l.slug}`)}
                      onClick={close}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Img image={l.image} sizes="76px" alt="" tint={tintFor(l.slug)} />
                    </Link>
                    <div className={s.info}>
                      <Link className={s.name} href={href(lang, `/p/${l.slug}`)} onClick={close}>
                        {title}
                      </Link>
                      {options ? <span className={s.sub}>{options}</span> : null}
                      {l.problem ? (
                        <span className={s.problem} role="alert">
                          {l.problem === 'qty_reduced'
                            ? fmt(d.cart.problems.qty_reduced, {
                                n: localizeDigits(l.available, lang),
                              })
                            : d.cart.problems[l.problem]}
                        </span>
                      ) : null}
                      <div className={s.foot}>
                        {canQty ? (
                          <QtyStepper
                            lang={lang}
                            qty={l.qty}
                            max={l.maxQty}
                            disabled={busy === l.variantId}
                            onChange={(q) => update(l.variantId, q)}
                            label={`${d.cart.qty}: ${title}`}
                          />
                        ) : (
                          <span className={s.sub}>
                            {d.cart.qty}: {localizeDigits(l.qty, lang)}
                          </span>
                        )}
                        <span className={s.price}>{formatPrice(l.unitPriceP * l.qty, lang)}</span>
                      </div>
                      <SaveForLater
                        line={l}
                        lang={lang}
                        className={s.saveLater}
                        disabled={busy === l.variantId}
                      />
                    </div>
                    <button
                      type="button"
                      className={s.remove}
                      disabled={busy === l.variantId}
                      onClick={() => update(l.variantId, 0)}
                      aria-label={`${d.cart.remove}: ${title}`}
                    >
                      <Icon name="close" size={16} className="bdc-ic bdc-ic--sm" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {cart && cart.appliedCoupons.length > 0 ? (
              <ul className={s.applied} aria-label={d.promos.cart.appliedTitle}>
                {cart.appliedCoupons.map((c) => (
                  <li key={c.couponId}>
                    <Icon name="tag" size={16} className="bdc-ic bdc-ic--sm" />
                    <span>
                      {c.name}
                      {c.code ? ` · ${c.code}` : ''}
                    </span>
                    {c.amountP > 0 ? <b>−{formatPrice(c.amountP, lang)}</b> : null}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className={s.foot2}>
              <div className={s.sumrow}>
                <span>{d.cart.subtotal}</span>
                <b>{formatPrice(cart?.subtotalP ?? 0, lang)}</b>
              </div>
              {cart && cart.discountP > 0 ? (
                <div className={`${s.sumrow} ${s.save}`}>
                  <span>{d.promos.cart.discount}</span>
                  <b>−{formatPrice(cart.discountP, lang)}</b>
                </div>
              ) : null}
              <div className={s.sumrow}>
                <span>{d.cart.delivery}</span>
                <span>{v.deliveryAtCheckout}</span>
              </div>
              <div className={s.total}>
                <span>{d.cart.total}</span>
                <b>{formatPrice(net, lang)}</b>
              </div>
              <div className={s.btns}>
                <Link className="bdc-btn" href={href(lang, '/cart')} onClick={close}>
                  {v.viewCart}
                </Link>
                {blocked ? (
                  <Link
                    className="bdc-btn bdc-btn--primary"
                    href={href(lang, '/cart')}
                    onClick={close}
                  >
                    {d.cart.blocked}
                  </Link>
                ) : (
                  <Link
                    className="bdc-btn bdc-btn--primary"
                    href={href(lang, '/checkout')}
                    onClick={close}
                  >
                    {v.checkout}
                    <Icon name="arrow-right" size={16} className="bdc-ic bdc-ic--sm" />
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
