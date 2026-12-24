'use client';
import type { ReactNode } from 'react';
import type { Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import { cx } from './cx';
import { Icon } from './Icon';
import s from './Stepper.module.css';
import { kit } from './strings';

/**
 * Quantity stepper (- n +). `solid` = filled primary (replaces the add button on cards), `outline` = cart lines /
 * product page. Respects `min` (default 1) and `max`; buttons disable at the bounds. Calls `onChange` with the new value.
 * With `onRemoveAtMin`, pressing minus at `min` calls it instead (card steppers use min 1 and "remove" = qty 0).
 */
export function QtyStepper({
  value,
  onChange,
  min = 1,
  max,
  variant = 'outline',
  size = 'md',
  lang = 'en',
  disabled,
  onRemoveAtMin,
  morph = false,
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  variant?: 'solid' | 'outline';
  size?: 'sm' | 'md';
  lang?: Lang;
  disabled?: boolean;
  onRemoveAtMin?: () => void;
  /** Play the scale morph on mount (add -> stepper swap). */
  morph?: boolean;
  className?: string;
}) {
  const t = kit(lang);
  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;
  return (
    <div
      className={cx(
        s.step,
        variant === 'outline' && s.outline,
        size === 'sm' && s.sm,
        morph && s.morph,
        className,
      )}
      role="group"
      aria-label={t.quantity}
    >
      <button
        type="button"
        aria-label={t.decrease}
        disabled={disabled || (atMin && !onRemoveAtMin)}
        onClick={() => (atMin ? onRemoveAtMin?.() : onChange(value - 1))}
      >
        <Icon name={atMin && onRemoveAtMin ? 'trash' : 'minus'} size={16} />
      </button>
      <output aria-live="polite">{localizeDigits(value, lang)}</output>
      <button
        type="button"
        aria-label={t.increase}
        disabled={disabled || atMax}
        onClick={() => onChange(value + 1)}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

/**
 * Add-to-cart control that morphs into a stepper. While `qty` is 0 it is a full-width button
 * (`variant`: default, "pre" for pre-orders, "notify" for out-of-stock); once `qty` > 0 it swaps to a solid stepper
 * with the morph animation. The parent owns `qty` (the cart) and handles `onAdd` / `onQtyChange`.
 */
export function AddButton({
  qty,
  onAdd,
  onQtyChange,
  max,
  variant = 'default',
  disabled,
  lang = 'en',
  children,
  icon,
  className,
}: {
  qty: number;
  onAdd: () => void;
  onQtyChange: (next: number) => void;
  max?: number;
  variant?: 'default' | 'pre' | 'notify';
  disabled?: boolean;
  lang?: Lang;
  /** Button text, e.g. "Add to cart". */
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  if (qty > 0) {
    return (
      <QtyStepper
        value={qty}
        min={1}
        max={max}
        variant="solid"
        lang={lang}
        disabled={disabled}
        onChange={onQtyChange}
        onRemoveAtMin={() => onQtyChange(0)}
        morph
        className={className}
      />
    );
  }
  return (
    <button
      type="button"
      className={cx(s.add, variant === 'pre' && s.pre, variant === 'notify' && s.notify, className)}
      disabled={disabled}
      onClick={onAdd}
    >
      {icon ?? <Icon name="cartPlus" size={17} />}
      {children}
    </button>
  );
}
