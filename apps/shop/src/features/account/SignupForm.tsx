'use client';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { Button, Icon, TextField } from '~/components/ui';
import { dict, fmt, type Lang } from '~/i18n';
import { AuthNotice, AuthPassword, OtpBoxes } from './AuthFields';
import { customerApi } from './api';
import s from './auth.module.css';
import { errorMessage, isEmail, normalizePhone } from './lib';
import { ResendRow } from './ResendRow';
import { setSessionMe } from './session';
import { resetWishlist } from './wishlist-store';

type Errs = Partial<Record<'name' | 'phone' | 'email' | 'password' | 'code', string>>;

/** Two steps: details -> SMS code. The account is created only when the code is confirmed. */
export function SignupForm({
  lang,
  next,
  otpRequired = true,
}: {
  lang: Lang;
  next: string;
  otpRequired?: boolean;
}) {
  const d = dict(lang).account;
  const router = useRouter();
  const [name, setName] = useState('');
  const [phoneIn, setPhoneIn] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ phone: string; sentTo: string; resendInSec: number } | null>(
    null,
  );
  const [errs, setErrs] = useState<Errs>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Finishes signup: with the SMS code, or without it when the server skips it (C100). */
  async function createAccount(phone: string, smsCode?: string) {
    setBusy(true);
    const r = await customerApi.signup({
      name: name.trim(),
      phone,
      email: email.trim() || undefined,
      password,
      code: smsCode,
    });
    if (!r.ok) {
      setBusy(false);
      setError(errorMessage(r, d.errors));
      return;
    }
    resetWishlist();
    setSessionMe(r.data.customer);
    router.replace(next);
    router.refresh();
  }

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(phoneIn);
    const found: Errs = {
      name: name.trim() ? undefined : d.errors.nameRequired,
      phone: phone ? undefined : d.errors.phoneInvalid,
      email: !email.trim() || isEmail(email) ? undefined : d.errors.emailInvalid,
      password: password.length >= 8 ? undefined : d.errors.passwordShort,
    };
    setErrs(found);
    setError(null);
    if (!phone || found.name || found.email || found.password) return;

    if (!otpRequired) {
      await createAccount(phone);
      return;
    }
    setBusy(true);
    const r = await customerApi.requestOtp(phone, 'signup');
    setBusy(false);
    if (!r.ok) {
      setError(errorMessage(r, d.errors));
      return;
    }
    setSent({ phone, sentTo: r.data.sentTo, resendInSec: r.data.resendInSec });
  }

  async function confirm(e: FormEvent) {
    e.preventDefault();
    if (!sent) return;
    setError(null);
    if (code.length !== 6) {
      setErrs({ code: d.errors.codeFormat });
      return;
    }
    setErrs({});
    await createAccount(sent.phone, code);
  }

  if (sent) {
    return (
      <form className={s.form} method="post" onSubmit={confirm} noValidate>
        <button
          type="button"
          className={`${s.linkBtn} ${s.back}`}
          onClick={() => {
            setSent(null);
            setCode('');
            setError(null);
          }}
        >
          <Icon name="chevL" size={16} />
          {d.changeNumber}
        </button>
        <h2 className="sr-only">{d.codeTitle}</h2>
        <p className={s.intro}>{fmt(d.codeSent, { phone: sent.sentTo })}</p>
        {error ? <AuthNotice kind="error">{error}</AuthNotice> : null}
        <OtpBoxes
          lang={lang}
          label={d.code}
          value={code}
          onChange={setCode}
          error={errs.code}
          autoFocus
        />
        <Button type="submit" variant="primary" size="lg" block loading={busy}>
          {busy ? d.working : d.createButton}
        </Button>
        <ResendRow
          lang={lang}
          phone={sent.phone}
          purpose="signup"
          initialSeconds={sent.resendInSec}
        />
      </form>
    );
  }

  return (
    <form className={s.form} method="post" onSubmit={sendCode} noValidate>
      {error ? <AuthNotice kind="error">{error}</AuthNotice> : null}
      <TextField
        label={d.name}
        error={errs.name}
        value={name}
        onChange={(e) => setName(e.target.value)}
        name="name"
        autoComplete="name"
      />
      <TextField
        label={d.phone}
        hint={d.phoneHint}
        error={errs.phone}
        value={phoneIn}
        onChange={(e) => setPhoneIn(e.target.value)}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
      />
      <TextField
        label={d.email}
        error={errs.email}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
      />
      <AuthPassword
        lang={lang}
        label={d.password}
        hint={d.passwordHint}
        error={errs.password}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        name="password"
        autoComplete="new-password"
      />
      <Button
        type="submit"
        variant="primary"
        size="lg"
        block
        loading={busy}
        iconRight={otpRequired && !busy ? <Icon name="arrowR" size={16} /> : undefined}
      >
        {busy ? d.working : otpRequired ? d.sendCode : d.createButton}
      </Button>
    </form>
  );
}
