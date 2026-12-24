import Link from 'next/link';
import type { ButtonHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from 'react';
import type { Lang } from '~/i18n';
import s from './Chips.module.css';
import { cx } from './cx';
import { Icon } from './Icon';
import { kit } from './strings';

type ChipBase = {
  active?: boolean;
  /** Dashed "coupon code" look. */
  coupon?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Filter / option chip. With `href` it is a link, with `onRemove` it becomes a removable
 * "active filter" chip (soft fill, x button), otherwise a toggle button (`active` = pressed).
 */
export function Chip({
  active,
  coupon,
  href,
  onRemove,
  removeLabel,
  lang,
  className,
  children,
  ...rest
}: ChipBase &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & {
    href?: string;
    onRemove?: () => void;
    removeLabel?: string;
    lang?: Lang;
  }) {
  if (onRemove) {
    return (
      <span className={cx(s.chip, s.removable, className)}>
        {children}
        <button
          type="button"
          className={s.x}
          onClick={onRemove}
          aria-label={removeLabel ?? kit(lang).remove}
        >
          <Icon name="close" size={14} strokeWidth={2.2} />
        </button>
      </span>
    );
  }
  const cls = cx(s.chip, active && s.isActive, coupon && s.coupon, className);
  if (href !== undefined) {
    return (
      <Link href={href} className={cls} aria-current={active ? 'true' : undefined}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" {...rest} className={cls} aria-pressed={active ?? undefined}>
      {children}
    </button>
  );
}

/** Round colour swatch (option picker). `color` is any CSS colour; label is the accessible name. */
export function Swatch({
  color,
  label,
  selected,
  disabled,
  onClick,
}: {
  color: string;
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={cx(s.swatch, selected && s.isSelected, disabled && s.isDisabled)}
      style={{ '--sw': color } as CSSProperties}
      aria-label={label}
      aria-pressed={selected ?? false}
      aria-disabled={disabled || undefined}
      title={label}
      onClick={disabled ? undefined : onClick}
    />
  );
}

/** Size/variant pill. `disabled` = sold out (struck through, not selectable). */
export function Pill({
  selected,
  disabled,
  onClick,
  children,
  className,
}: {
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cx(s.pill, selected && s.isSelected, disabled && s.isDisabled, className)}
      aria-pressed={selected ?? false}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </button>
  );
}

export type BadgeTone =
  | 'sale'
  | 'flash'
  | 'pre'
  | 'up'
  | 'new'
  | 'oos'
  | 'cod'
  | 'warn'
  | 'outline';

/** Small label badge. */
export function Badge({
  tone = 'sale',
  icon,
  children,
  className,
  ...rest
}: { tone?: BadgeTone; icon?: ReactNode } & HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...rest} className={cx(s.badge, s[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

/** "LIVE" pill with a pinging dot (flash sale running). */
export function LiveDot({ lang = 'en', label }: { lang?: Lang; label?: string }) {
  return (
    <span className={s.live}>
      <span className={s.liveDot} aria-hidden="true" />
      {label ?? kit(lang).live}
    </span>
  );
}
