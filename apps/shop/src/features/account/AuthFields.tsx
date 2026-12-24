'use client';
import { localizeDigits } from '@bdc/i18n';
import {
  type ClipboardEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import { Field, Input } from '~/components/ui';
import { cx } from '~/components/ui/cx';
import { dict, fmt, type Lang } from '~/i18n';
import s from './auth.module.css';
import { authText } from './auth-strings';
import { cleanCode } from './lib';

/** Form-level error / success message (announced to screen readers). */
export function AuthNotice({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <div className={kind === 'error' ? s.alert : s.ok} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

/** Password input with a show/hide toggle (helps on phones). */
export function AuthPassword({
  lang,
  label,
  hint,
  error,
  ...input
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
  lang: Lang;
  label: string;
  hint?: ReactNode;
  error?: string | null;
}) {
  const [shown, setShown] = useState(false);
  const d = dict(lang).account;
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <div className={s.pw}>
        <Input {...input} id={id} type={shown ? 'text' : 'password'} invalid={Boolean(error)} />
        <button
          type="button"
          className={s.pwToggle}
          aria-pressed={shown}
          onClick={() => setShown((v) => !v)}
        >
          {shown ? d.hidePassword : d.showPassword}
        </button>
      </div>
    </Field>
  );
}

const LEN = 6;

/**
 * Six one-digit boxes for the SMS code. `value` is the joined digits. The first box carries
 * `autocomplete="one-time-code"` and a multi-digit change (paste, SMS autofill, Bangla digits) is
 * spread across the boxes. Backspace on an empty box steps back; arrows move.
 */
export function OtpBoxes({
  lang,
  label,
  value,
  onChange,
  error,
  autoFocus,
}: {
  lang: Lang;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  autoFocus?: boolean;
}) {
  const t = authText(lang);
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: LEN }, (_, i) => value[i] ?? '');
  const focus = (i: number) => refs.current[Math.max(0, Math.min(LEN - 1, i))]?.focus();

  function put(i: number, raw: string) {
    const clean = cleanCode(raw);
    const next = value.slice(0, i) + clean + value.slice(i + (clean.length || 1));
    onChange(cleanCode(clean ? next : value.slice(0, i) + value.slice(i + 1)));
    if (clean) focus(i + clean.length);
  }
  function onKey(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[i]) {
      e.preventDefault();
      onChange(value.slice(0, Math.max(0, i - 1)) + value.slice(i));
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  }
  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const clean = cleanCode(e.clipboardData.getData('text'));
    if (!clean) return;
    e.preventDefault();
    onChange(clean);
    focus(clean.length);
  }

  return (
    <div>
      <div className={s.otp} role="group" aria-label={label}>
        {digits.map((d, i) => (
          <input
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed six slots
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className={cx(d && s.filled, error && s.bad)}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={fmt(t.digit, { n: localizeDigits(i + 1, lang) })}
            aria-invalid={error ? true : undefined}
            // biome-ignore lint/a11y/noAutofocus: the boxes are the only thing on this step
            autoFocus={autoFocus && i === 0}
            onChange={(e) => put(i, e.target.value)}
            onKeyDown={(e) => onKey(i, e)}
            onPaste={onPaste}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      {error ? (
        <p className={s.otpErr} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
