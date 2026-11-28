import type { ReactNode } from 'react';
import s from './Alert.module.css';

/** Form- or page-level message (announced to screen readers): error = alert, ok = status. */
export function Alert({ kind, children }: { kind: 'error' | 'ok'; children: ReactNode }) {
  return (
    <div className={kind === 'error' ? s.alert : s.ok} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
