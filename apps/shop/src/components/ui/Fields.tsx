import {
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
} from 'react';
import { cx } from './cx';
import s from './Fields.module.css';

/** Label + control + hint/error wrapper. Pass the control as children, or use TextField for the common case. */
export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.field, className)}>
      {label ? (
        <label className={s.label} htmlFor={htmlFor}>
          {label}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className={cx(s.hint, s.isError)} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className={s.hint}>{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };
export function Input({ invalid, className, ...rest }: InputProps) {
  return (
    <input
      {...rest}
      className={cx(s.input, invalid && s.isError, className)}
      aria-invalid={invalid || undefined}
    />
  );
}

export function Select({
  invalid,
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select
      {...rest}
      className={cx(s.input, s.select, invalid && s.isError, className)}
      aria-invalid={invalid || undefined}
    >
      {children}
    </select>
  );
}

export function Textarea({
  invalid,
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...rest}
      className={cx(s.input, s.area, invalid && s.isError, className)}
      aria-invalid={invalid || undefined}
    />
  );
}

/** Field + Input wired together (label for/id, hint, error). */
export function TextField({
  label,
  hint,
  error,
  id,
  className,
  ...rest
}: Omit<InputProps, 'invalid'> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={className}>
      <Input {...rest} id={fid} invalid={Boolean(error)} />
    </Field>
  );
}

/** Pill-shaped group: optional prefix (e.g. +880), an input and an optional trailing action (button). */
export function InputGroup({
  prefix,
  children,
  className,
}: {
  prefix?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx(s.group, className)}>
      {prefix ? <span className={s.pre}>{prefix}</span> : null}
      {children}
    </div>
  );
}

/** The input to place inside an InputGroup (no border of its own). */
export function GroupInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={cx(s.input, s.bare, className)} />;
}

export function Checkbox({
  label,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode }) {
  return (
    <label className={cx(s.check, className)}>
      <input {...rest} type="checkbox" />
      <span>{label}</span>
    </label>
  );
}

export function Radio({
  label,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode }) {
  return (
    <label className={cx(s.check, className)}>
      <input {...rest} type="radio" />
      <span>{label}</span>
    </label>
  );
}

/** Radio shown as a selectable card (payment/delivery options). `children` = extra detail under the title. */
export function RadioCard({
  title,
  aside,
  children,
  className,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'title'> & {
  title: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <label className={cx(s.rcard, className)}>
      <input {...rest} type="radio" className={s.rcardInput} />
      <span className={s.rcardDot} aria-hidden="true" />
      <span className={s.rcardBody}>
        <span className={s.rcardTitle}>{title}</span>
        {children ? <span className={s.rcardSub}>{children}</span> : null}
      </span>
      {aside ? <span className={s.rcardAside}>{aside}</span> : null}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Accessible name. */
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={cx(s.switch, checked && s.isOn, className)}
      onClick={() => onChange(!checked)}
    />
  );
}
