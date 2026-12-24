'use client';
import { cx } from './cx';
import s from './Heart.module.css';
import { Icon } from './Icon';

/**
 * Wishlist heart toggle with pop + 6-dot burst when switched on. Presentational: the parent owns `on`
 * and the toggle logic (see features/account/WishlistHeart). `floating` positions it top-right inside a
 * `position: relative` parent (cards); `large` is the 44px product-page variant.
 */
export function Heart({
  on,
  onClick,
  label,
  floating = false,
  large = false,
  className,
}: {
  on: boolean;
  onClick?: () => void;
  /** Accessible name (e.g. "Wishlist"). */
  label: string;
  floating?: boolean;
  large?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cx(s.heart, floating && s.floating, large && s.large, on && s.isOn, className)}
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon name="heart" size={large ? 22 : 19} />
    </button>
  );
}
