'use client';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cx } from './cx';
import { Icon } from './Icon';
import s from './Toast.module.css';

export type ToastTone = 'success' | 'error' | 'info';
export type ToastOptions = {
  tone?: ToastTone;
  /** Milliseconds before it hides itself (default 2600). */
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
};
type Item = ToastOptions & { id: number; message: ReactNode };
type Api = {
  show: (message: ReactNode, opts?: ToastOptions) => number;
  dismiss: (id: number) => void;
};

const NOOP: Api = { show: () => 0, dismiss: () => undefined };
const Ctx = createContext<Api>(NOOP);

/** Toast API: `const toast = useToast(); toast.show('Added to cart', { actionLabel: 'View', onAction })`. No-op without a provider. */
export function useToast(): Api {
  return useContext(Ctx);
}

const ICONS: Record<ToastTone, 'check' | 'alert' | 'info'> = {
  success: 'check',
  error: 'alert',
  info: 'info',
};

/** Mount once near the root (the shell does). Renders the live region and auto-hides each toast after `duration`. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    const t = timers.current.get(id);
    if (t) clearTimeout(t);
    timers.current.delete(id);
    setItems((xs) => xs.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (message: ReactNode, opts: ToastOptions = {}) => {
      const id = ++seq.current;
      setItems((xs) => [...xs.slice(-2), { ...opts, id, message }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), opts.duration ?? 2600),
      );
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const t of map.values()) clearTimeout(t);
      map.clear();
    };
  }, []);

  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className={s.toasts} role="status" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={cx(s.toast, t.tone === 'error' && s.error, t.tone === 'info' && s.info)}
          >
            <span className={s.icon}>
              <Icon name={ICONS[t.tone ?? 'success']} size={15} strokeWidth={2.6} />
            </span>
            <span className={s.msg}>{t.message}</span>
            {t.actionLabel ? (
              <button
                type="button"
                className={s.act}
                onClick={() => {
                  t.onAction?.();
                  dismiss(t.id);
                }}
              >
                {t.actionLabel}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
