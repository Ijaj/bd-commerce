'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Checkbox, Crumbs, EmptyPanel, Icon, PageHead, RadioCard, TextField, Textarea, Field } from '~/components/ui';
import { call, isEmail, normalizePhone } from '~/features/account/lib';
import { Alert } from '~/features/cart/Alert';
import { clearLocalCart, setCart, useCart } from '~/features/cart/store';
import type { Cart } from '~/features/cart/types';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { formatPrice } from '~/lib/format';
import { browserApi } from '~/lib/api-browser';
import type { Me } from '~/lib/types';
import { AddressFields } from './AddressFields';
import {
  type AddressErrors,
  type AddressValue,
  addressBody,
  EMPTY_ADDRESS,
  validateAddress,
} from './address';
import s from './checkout.module.css';
import { cartNoticeFor, checkoutError, rememberPlaced } from './errors';
import { etaText } from './eta';
import { OtpBlock } from './OtpBlock';
import { Step } from './Step';
import { Summary } from './Summary';
import type { Address, Quote } from './types';

type QuoteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ok'; quote: Quote }
  | { status: 'error'; message: string };

type GuestErrors = Partial<Record<'name' | 'phone' | 'email', string>>;

const NEW = 'new';

/**
 * Checkout (COD only in P1). Logged-in customers pick a saved address or add one; guests give
 * name + phone (+ email) and an address. The delivery quote refreshes whenever the location
 * changes, and the idempotency key is generated once per page load so a double tap or a retry
 * after a flaky network can never create two orders.
 */
export function CheckoutForm({
  lang,
  initialCart,
  me,
  addresses,
}: {
  lang: Lang;
  initialCart: Cart | null;
  me: Me | null;
  addresses: Address[];
}) {
  const d = dict(lang).checkout;
  const router = useRouter();
  const live = useCart();
  const cart = live ?? initialCart;
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const [choice, setChoice] = useState<string>(defaultAddress?.id ?? NEW);
  const [guest, setGuest] = useState({ name: '', phone: '', email: '' });
  const [guestErrors, setGuestErrors] = useState<GuestErrors>({});
  const [newAddr, setNewAddr] = useState<AddressValue>({
    ...EMPTY_ADDRESS,
    name: me?.name ?? '',
    phone: me?.phone ?? '',
  });
  const [addrErrors, setAddrErrors] = useState<AddressErrors>({});
  const [saveNew, setSaveNew] = useState(true);
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [quote, setQuote] = useState<QuoteState>({ status: 'idle' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [limitHit, setLimitHit] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialCart) setCart(initialCart);
  }, [initialCart]);

  const patchAddr = useCallback((p: Partial<AddressValue>) => {
    setNewAddr((v) => ({ ...v, ...p }));
    setAddrErrors({});
  }, []);

  const saved = choice === NEW ? null : (addresses.find((a) => a.id === choice) ?? null);
  const loc = saved
    ? { districtId: saved.districtId, upazilaId: saved.upazilaId, areaId: saved.areaId }
    : newAddr.districtId !== null && newAddr.upazilaId !== null
      ? { districtId: newAddr.districtId, upazilaId: newAddr.upazilaId, areaId: null }
      : null;
  const locKey = loc ? `${loc.districtId}:${loc.upazilaId}:${loc.areaId ?? ''}` : '';
  const cartKey = cart ? `${cart.count}:${cart.subtotalP}` : '';

  // Live quote. `latest` drops answers that arrive after the location changed again.
  const latest = useRef(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: locKey/cartKey encode `loc`/`cart`
  useEffect(() => {
    const n = ++latest.current;
    if (!loc || !cart || cart.items.length === 0) {
      setQuote({ status: 'idle' });
      return;
    }
    setQuote({ status: 'loading' });
    void call<Quote>(browserApi.POST('/v1/checkout/quote', { body: loc })).then((r) => {
      if (n !== latest.current) return;
      setQuote(
        r.ok
          ? { status: 'ok', quote: r.data }
          : { status: 'error', message: checkoutError(r, d.errors, lang) },
      );
    });
  }, [locKey, cartKey]);

  if (!cart) return null;
  const crumbs = [{ label: dict(lang).nav.home, href: href(lang, '/') }, { label: d.title }];
  if (cart.items.length === 0) {
    return (
      <div className={s.page}>
        <Crumbs items={crumbs} label={dict(lang).shell.breadcrumb} />
        <PageHead title={d.title} />
        <EmptyPanel
          icon="cart"
          title={d.emptyTitle}
          body={d.emptyBody}
          action={
            <Button variant="primary" href={href(lang, '/')}>
              {d.toShop}
            </Button>
          }
        />
      </div>
    );
  }

  const q = quote.status === 'ok' ? quote.quote : null;
  const cartBlocked = cart.items.some((l) => l.problem !== null);
  const quoteProblem = q?.problems[0] ?? null;
  const blocked = cartBlocked || quoteProblem !== null || quote.status === 'error';
  const otpPhone = me ? me.phone : normalizePhone(guest.phone);

  function fail(text: string) {
    setFormError(text);
    queueMicrotask(() => errorRef.current?.focus());
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setLimitHit(false);

    const gErr: GuestErrors = {};
    if (!me) {
      if (!guest.name.trim()) gErr.name = d.errors.nameRequired;
      if (!normalizePhone(guest.phone)) gErr.phone = d.errors.phoneInvalid;
      if (guest.email.trim() && !isEmail(guest.email)) gErr.email = d.errors.emailInvalid;
    }
    const aErr = choice === NEW ? validateAddress(newAddr, d.errors, me !== null) : {};
    setGuestErrors(gErr);
    setAddrErrors(aErr);
    if (Object.keys(gErr).length > 0 || Object.keys(aErr).length > 0) {
      fail(d.fixErrors);
      return;
    }
    if (blocked || !q) {
      fail(quote.status === 'error' ? quote.message : d.errors.addressRequired);
      return;
    }
    if (q.guestOtpRequired && code.length !== 6) {
      setCodeError(d.errors.codeRequired);
      fail(d.errors.codeRequired);
      return;
    }

    setSubmitting(true);
    setCodeError(null);
    const r = await call(
      browserApi.POST('/v1/checkout/place', {
        body: {
          ...(saved
            ? { addressId: saved.id }
            : {
                address: {
                  ...addressBody(newAddr),
                  // Guests give their contact details once, above; the address reuses them.
                  ...(me ? {} : { name: guest.name.trim(), phone: guest.phone.trim() }),
                },
              }),
          ...(me
            ? {}
            : {
                guest: {
                  name: guest.name.trim(),
                  phone: guest.phone.trim(),
                  ...(guest.email.trim() ? { email: guest.email.trim() } : {}),
                },
              }),
          ...(q.guestOtpRequired ? { otpCode: code } : {}),
          ...(note.trim() ? { note: note.trim() } : {}),
          lang,
          idempotencyKey,
        },
      }),
    );
    if (!r.ok) {
      const notice = cartNoticeFor(r.code);
      if (notice) {
        router.replace(`${href(lang, '/cart')}?notice=${notice}`);
        return;
      }
      setSubmitting(false);
      const text = checkoutError(r, d.errors, lang);
      if (r.code === 'OTP_INVALID' || r.code === 'OTP_EXPIRED' || r.code === 'TOO_MANY_ATTEMPTS') {
        setCodeError(text);
      }
      if (r.code === 'GUEST_LIMIT') setLimitHit(true);
      fail(text);
      return;
    }

    rememberPlaced({
      orderNo: r.data.orderNo,
      grandTotalP: r.data.grandTotalP,
      codDueP: r.data.codDueP,
      etaMinDays: q.zone.etaMinDays,
      etaMaxDays: q.zone.etaMaxDays,
      zoneName: lang === 'bn' && q.zone.nameBn ? q.zone.nameBn : q.zone.nameEn,
      discounts: q.appliedCoupons.map((c) => ({
        name: c.name,
        code: c.code,
        amountP: c.amountP,
        freeDelivery: c.freeDelivery,
      })),
    });
    if (me && choice === NEW && saveNew) {
      // Best effort: the order is already placed, a failed save must not block the success page.
      await call(
        browserApi.POST('/v1/customer/addresses', {
          body: {
            ...addressBody(newAddr),
            label: newAddr.label.trim() || null,
            isDefault: addresses.length === 0,
          },
        }),
      );
    }
    clearLocalCart();
    router.replace(href(lang, `/order/${r.data.orderNo}`));
  }

  const loginHref = `${href(lang, '/login')}?next=${encodeURIComponent(href(lang, '/checkout'))}`;
  let stepNo = 0;
  const zone = q ? (lang === 'bn' && q.zone.nameBn ? q.zone.nameBn : q.zone.nameEn) : null;

  return (
    <div className={s.page}>
      <Crumbs items={crumbs} label={dict(lang).shell.breadcrumb} />
      <PageHead
        title={d.title}
        sub={me ? undefined : d.contactGuestIntro}
      />
      <form className={s.layout} onSubmit={submit} noValidate>
        <div className={s.flow}>
          <Step
            n={++stepNo}
            id="co-contact"
            title={d.contact}
            done={me !== null}
            aside={me ? <span className={s.verified}>{d.verified}</span> : undefined}
          >
            {me ? (
              <div className={s.contactUser}>
                <span className={s.avatar} aria-hidden="true">
                  {me.name.trim().charAt(0).toUpperCase()}
                </span>
                <p>
                  {me.name} <span className={s.muted}>({me.phone})</span>
                </p>
              </div>
            ) : (
              <>
                <p className={s.muted}>
                  {d.haveAccount}{' '}
                  <Link className={s.link} href={loginHref}>
                    {d.loginToFill}
                  </Link>
                </p>
                <div className={s.form}>
                  <TextField
                    label={d.name}
                    autoComplete="name"
                    value={guest.name}
                    error={guestErrors.name}
                    onChange={(e) => setGuest((g) => ({ ...g, name: e.target.value }))}
                  />
                  <TextField
                    label={d.phone}
                    hint={d.phoneHint}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={guest.phone}
                    error={guestErrors.phone}
                    onChange={(e) => setGuest((g) => ({ ...g, phone: e.target.value }))}
                  />
                  <TextField
                    className={s.full}
                    label={d.email}
                    hint={d.emailHint}
                    type="email"
                    autoComplete="email"
                    value={guest.email}
                    error={guestErrors.email}
                    onChange={(e) => setGuest((g) => ({ ...g, email: e.target.value }))}
                  />
                </div>
              </>
            )}
          </Step>

          <Step n={++stepNo} id="co-ship" title={d.shipTo} sub={d.shipToSub}>
            {addresses.length > 0 ? (
              <fieldset className={s.choices}>
                <legend className="sr-only">{d.savedAddresses}</legend>
                {addresses.map((a) => (
                  <RadioCard
                    key={a.id}
                    name="address"
                    checked={choice === a.id}
                    onChange={() => setChoice(a.id)}
                    title={`${a.label ? `${a.label}: ` : ''}${a.name}, ${a.phone}`}
                  >
                    {a.line}, {lang === 'bn' && a.placeTextBn ? a.placeTextBn : a.placeText}
                  </RadioCard>
                ))}
                <RadioCard
                  name="address"
                  checked={choice === NEW}
                  onChange={() => setChoice(NEW)}
                  title={d.newAddress}
                />
              </fieldset>
            ) : null}
            {choice === NEW ? (
              <div className={s.form}>
                <AddressFields
                  lang={lang}
                  value={newAddr}
                  errors={addrErrors}
                  onChange={patchAddr}
                  contact={me !== null}
                  withLabel={me !== null}
                />
                {me ? (
                  <Checkbox
                    className={s.full}
                    checked={saveNew}
                    onChange={(e) => setSaveNew(e.target.checked)}
                    label={d.saveAddress}
                  />
                ) : null}
              </div>
            ) : null}
            {quote.status === 'error' ? <Alert kind="error">{quote.message}</Alert> : null}
          </Step>

          <Step n={++stepNo} id="co-delivery" title={d.delivery} sub={d.deliverySub}>
            {q && zone ? (
              <div className={s.choices}>
                <RadioCard
                  name="delivery"
                  checked
                  readOnly
                  title={zone}
                  aside={<Icon name="truck" size={20} />}
                >
                  {etaText(lang, q.zone.etaMinDays, q.zone.etaMaxDays)}
                </RadioCard>
              </div>
            ) : (
              <p className={s.muted} aria-live="polite">
                {quote.status === 'loading' ? d.quoting : d.deliveryPick}
              </p>
            )}
          </Step>

          <Step n={++stepNo} id="co-pay" title={d.payment}>
            <div className={s.choices}>
              <RadioCard
                name="payment"
                checked
                readOnly
                title={d.cod}
                aside={<Icon name="cash" size={20} />}
              >
                {d.codBody}
              </RadioCard>
            </div>
          </Step>

          {q?.guestOtpRequired ? (
            <OtpBlock
              key={otpPhone ?? ''}
              lang={lang}
              n={++stepNo}
              phone={otpPhone}
              code={code}
              onCode={(c) => {
                setCode(c);
                setCodeError(null);
              }}
              error={codeError}
            />
          ) : null}

          <Step n={++stepNo} id="co-note" title={d.stepReview}>
            <Field label={d.note} hint={d.noteHint} htmlFor="co-note-in">
              <Textarea
                id="co-note-in"
                maxLength={500}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </Field>
            <p className={s.muted}>{d.placeHint}</p>
          </Step>
        </div>

        <div className={s.side}>
          <Summary lang={lang} cart={cart} quote={q} quoting={quote.status === 'loading'}>
            {cartBlocked || quoteProblem ? (
              <p className={s.error} role="alert">
                {quoteProblem ? d.problems[quoteProblem] : d.problems.CART_CHANGED}{' '}
                <Link className={s.link} href={href(lang, '/cart')}>
                  {d.editCart}
                </Link>
              </p>
            ) : null}
            <div ref={errorRef} tabIndex={-1} className={s.errorBox}>
              {formError ? <Alert kind="error">{formError}</Alert> : null}
              {limitHit && !me ? (
                <Link className={s.link} href={loginHref}>
                  {d.loginToOrder}
                </Link>
              ) : null}
            </div>
            <div className={s.placeBar}>
              <span className={s.placeTotal}>
                <span>{d.placeTotal}</span>
                <b>{formatPrice(q?.grandTotalP ?? cart.subtotalP, lang)}</b>
              </span>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                block
                loading={submitting}
                disabled={submitting || blocked}
              >
                {submitting ? d.placing : d.place}
              </Button>
            </div>
          </Summary>
        </div>
      </form>
    </div>
  );
}
