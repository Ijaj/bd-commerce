'use client';
import { type ChangeEvent, type ReactNode, useId, useRef } from 'react';
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import u from './ui.module.css';

/**
 * Six code boxes over ONE real input (so paste, SMS autofill and screen readers behave natively).
 * The input is invisible and fills the group; the boxes just show its digits and the caret slot.
 */
export function OtpField({
  lang,
  label,
  value,
  onChange,
  error,
  length = 6,
}: {
  lang: Lang;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string | null;
  length?: number;
}) {
  const id = useId();
  const errId = `${id}-e`;
  const ref = useRef<HTMLInputElement>(null);
  const cells: ReactNode[] = [];
  for (let i = 0; i < length; i++) {
    const ch = value[i];
    cells.push(
      <span
        key={i}
        className={`${u.otpCell} ${ch ? u.otpFilled : ''} ${i === value.length ? u.otpNext : ''}`}
        aria-hidden="true"
      >
        {ch ? localizeDigits(ch, lang) : ''}
      </span>,
    );
  }
  return (
    <div className={u.stackSm}>
      <label className="bdc-label" htmlFor={id}>
        <span className="bdc-sr">{label}</span>
      </label>
      <div className={u.otp} onClick={() => ref.current?.focus()}>
        <div className={u.otpCells}>{cells}</div>
        <input
          ref={ref}
          id={id}
          className={u.otpInput}
          name="code"
          value={value}
          onChange={onChange}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={12}
          // the code box is the only thing on this step; focusing it saves a tap
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
        />
      </div>
      {error ? (
        <span id={errId} style={{ color: 'var(--bdc-sale-ink)', fontSize: 12 }}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
