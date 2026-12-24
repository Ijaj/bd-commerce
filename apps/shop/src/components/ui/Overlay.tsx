'use client';
import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Lang } from '~/i18n';
import { cx } from './cx';
import { Icon } from './Icon';
import s from './Overlay.module.css';
import { kit } from './strings';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Open/close lifecycle shared by Drawer and BottomSheet: stays mounted for `ms` after closing so the
 * exit transition can play, then unmounts. `shown` flips one frame after mount to start the enter transition.
 */
function usePresence(open: boolean, ms: number) {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(raf);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return { mounted, shown };
}

/** While `active`: Esc closes, Tab stays inside `ref`, page scroll is locked, focus returns to the opener on close. */
function useDialog(active: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const root = ref.current;
    const first = root?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? root)?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !root) return;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }
      const a = nodes[0];
      const z = nodes[nodes.length - 1];
      if (!a || !z) return;
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.({ preventScroll: true });
    };
  }, [active, ref]);
}

/** Dimmed backdrop; click closes. Used by Drawer and BottomSheet, exported for custom panels. */
export function Overlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div
      className={cx(s.overlay, open && s.isOpen)}
      onClick={onClose}
      onKeyDown={undefined}
      aria-hidden="true"
    />
  );
}

type PanelProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  /** Visible heading in the header (defaults to none: pass your own header in children). */
  title?: ReactNode;
  children: ReactNode;
  lang?: Lang;
  className?: string;
  /** Sticky footer area (BottomSheet: actions). */
  footer?: ReactNode;
};

function Panel({
  kind,
  open,
  onClose,
  label,
  title,
  children,
  lang,
  className,
  footer,
  side = 'left',
}: PanelProps & { kind: 'drawer' | 'sheet'; side?: 'left' | 'right' }) {
  const { mounted, shown } = usePresence(open, kind === 'sheet' ? 520 : 320);
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialog(open && mounted, ref, onClose);
  if (!mounted || typeof document === 'undefined') return null;
  const t = kit(lang);
  const closeBtn = (
    <button type="button" className={s.close} onClick={onClose} aria-label={t.close}>
      <Icon name="close" size={22} />
    </button>
  );
  return createPortal(
    <>
      <Overlay open={shown} onClose={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title ? undefined : label}
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cx(
          kind === 'drawer' ? s.drawer : s.sheet,
          kind === 'drawer' && side === 'right' && s.right,
          shown && s.isOpen,
          className,
        )}
      >
        {kind === 'sheet' ? <div className={s.grab} aria-hidden="true" /> : null}
        {title ? (
          <div className={kind === 'drawer' ? s.drawerHead : s.sheetHead}>
            <h2 id={titleId} className={s.title}>
              {title}
            </h2>
            {closeBtn}
          </div>
        ) : null}
        {children}
        {footer ? <div className={s.foot}>{footer}</div> : null}
      </div>
    </>,
    document.body,
  );
}

/** Side panel (menu, cart). 320ms slide, focus trapped, Esc / backdrop close, body scroll locked. */
export function Drawer(props: PanelProps & { side?: 'left' | 'right' }) {
  return <Panel kind="drawer" {...props} />;
}

/** Bottom sheet (filters, option pickers). 520ms slide-up. Same behaviour as Drawer. */
export function BottomSheet(props: PanelProps) {
  return <Panel kind="sheet" {...props} />;
}
