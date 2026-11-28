'use client';
import Link from 'next/link';
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import s from './Button.module.css';
import { cx } from './cx';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'ghost'
  | 'outline'
  | 'soft'
  | 'sale'
  | 'light'
  | 'onDeep';
export type ButtonSize = 'sm' | 'md' | 'lg';

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  children?: ReactNode;
};
type AsButton = Common & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children'
  >;
type AsLink = Common & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'children' | 'href'
  > & {
    disabled?: boolean;
  };
export type ButtonProps = AsButton | AsLink;

/**
 * Pill button. Renders `<a>` when `href` is set (Next `Link` for in-app paths starting with "/"),
 * otherwise `<button type="button">` (pass `type="submit"` explicitly for forms).
 * `loading` shows animated dots and blocks clicks; `disabled` dims and blocks clicks.
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'outline',
    size = 'md',
    block = false,
    loading = false,
    iconLeft,
    iconRight,
    children,
    className,
    ...rest
  } = props;
  const cls = cx(
    s.btn,
    s[variant],
    size !== 'md' && s[size],
    block && s.block,
    loading && s.isLoading,
    className,
  );
  const inner = (
    <>
      {iconLeft ? <span className={s.slot}>{iconLeft}</span> : null}
      {children}
      {iconRight ? <span className={s.slot}>{iconRight}</span> : null}
    </>
  );

  if ('href' in props && props.href !== undefined) {
    const { href, disabled, onClick, ...a } = rest as AsLink;
    const off = disabled || loading;
    const click = (e: MouseEvent<HTMLAnchorElement>) => {
      if (off) {
        e.preventDefault();
        return;
      }
      onClick?.(e);
    };
    const common = {
      ...a,
      className: cx(cls, off && s.isDisabled),
      'aria-disabled': off || undefined,
      tabIndex: off ? -1 : a.tabIndex,
      onClick: click,
    };
    return href.startsWith('/') && !href.startsWith('//') ? (
      <Link href={href} {...common}>
        {inner}
      </Link>
    ) : (
      <a href={href} {...common}>
        {inner}
      </a>
    );
  }
  const { type = 'button', disabled, ...b } = rest as AsButton;
  return (
    <button
      {...b}
      type={type}
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {inner}
    </button>
  );
}

/**
 * Round icon-only button (header actions). `label` is the accessible name (required).
 * `badge` shows a count bubble that bounces whenever the count changes (hidden at 0/undefined).
 */
export function IconButton({
  label,
  badge,
  href,
  children,
  className,
  ...rest
}: {
  label: string;
  badge?: number | string;
  href?: string;
  children: ReactNode;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'>) {
  const prev = useRef(badge);
  const [bump, setBump] = useState<'a' | 'b' | null>(null);
  useEffect(() => {
    if (prev.current !== badge) {
      // alternate the class so the keyframe restarts on every change
      setBump((b) => (b === 'a' ? 'b' : 'a'));
      prev.current = badge;
    }
  }, [badge]);
  const show = badge !== undefined && badge !== 0 && badge !== '';
  const bubble = show ? (
    <span className={cx(s.badge, bump === 'a' && s.bumpA, bump === 'b' && s.bumpB)}>{badge}</span>
  ) : null;
  if (href !== undefined) {
    return (
      <Link href={href} className={cx(s.ibtn, className)} aria-label={label} title={label}>
        {children}
        {bubble}
      </Link>
    );
  }
  return (
    <button
      type="button"
      {...rest}
      className={cx(s.ibtn, className)}
      aria-label={label}
      title={label}
    >
      {children}
      {bubble}
    </button>
  );
}
