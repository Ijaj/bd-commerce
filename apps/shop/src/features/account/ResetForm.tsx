'use client';
import { type FormEvent, useState } from 'react';
import { Button, Icon, TextField } from '~/components/ui';
import { dict, fmt, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { AuthNotice, AuthPassword, OtpBoxes } from './AuthFields';
import { customerApi } from './api';
import s from './auth.module.css';
import { errorMessage, normalizePhone } from './lib';
import { ResendRow } from './ResendRow';

type Errs = Partial<Record<'phone' | 'password' | 'code', string>>;

/** phone -> code + new password -> done. An unknown phone behaves the same (no enumeration). */
export function ResetForm({ lang }: { lang: Lang }) {
  const d = dict(lang).account;
  const [phoneIn, setPhoneIn] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState<{ phone: string; sentTo: string; resendInSec: number } | null>(
    null,
  );
  const [done, setDone] = useState(false);
  const [errs, setErrs] = useState<Errs>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    const phone = normalizePhone(phoneIn);
    setErrs({ phone: phone ? undefined : d.errors.phoneInvalid });
    setError(null);
    if (!phone) return;
    setBusy(true);
    const r = await customerApi.requestOtp(phone, 'reset');
    setBusy(false);
    if (!r.ok) {
      setError(errorMessage(r, d.errors));
      return;
    }
    setSent({ phone, sentTo: r.data.sentTo, resendInSec: r.data.resendInSec });
  }

  async function setNew(e: FormEvent) {
    e.preventDefault();
    if (!sent) return;
    const found: Errs = {
      code: code.length === 6 ? undefined : d.errors.codeFormat,
      password: password.length >= 8 ? undefined : d.errors.passwordShort,
    };
    setErrs(found);
    setError(null);
    if (found.code || found.password) return;
    setBusy(true);
    const r = await customerApi.reset({ phone: sent.phone, code, password });
    setBusy(false);
    if (!r.ok) {
      setError(errorMessage(r, d.errors));
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className={s.form}>
        <AuthNotice kind="ok">{d.resetDone}</AuthNotice>
        <Button href={href(lang, '/login')} variant="primary" size="lg" block>
          {d.backToLogin}
        </Button>
      </div>
    );
  }

  if (sent) {
    return (
      <form className={s.form} method="post" onSubmit={setNew} noValidate>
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
        <p className={s.intro}>{fmt(d.resetCodeIntro, { phone: sent.sentTo })}</p>
        {error ? <AuthNotice kind="error">{error}</AuthNotice> : null}
        <OtpBoxes
          lang={lang}
          label={d.code}
          value={code}
          onChange={setCode}
          error={errs.code}
          autoFocus
        />
        <AuthPassword
          lang={lang}
          label={d.newPassword}
          hint={d.passwordHint}
          error={errs.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          name="password"
          autoComplete="new-password"
        />
        <Button type="submit" variant="primary" size="lg" block loading={busy}>
          {busy ? d.working : d.resetButton}
        </Button>
        <ResendRow
          lang={lang}
          phone={sent.phone}
          purpose="reset"
          initialSeconds={sent.resendInSec}
        />
      </form>
    );
  }

  return (
    <form className={s.form} method="post" onSubmit={sendCode} noValidate>
      <p className={s.intro}>{d.resetIntro}</p>
      {error ? <AuthNotice kind="error">{error}</AuthNotice> : null}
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
      <Button type="submit" variant="primary" size="lg" block loading={busy}>
        {busy ? d.working : d.sendCode}
      </Button>
    </form>
  );
}
