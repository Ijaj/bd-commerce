import type { ReactNode } from 'react';
import s from './Overlay.module.css';

/** Padded, divided block inside a Drawer, with an optional small caps heading. */
export function DrawerSection({ heading, children }: { heading?: ReactNode; children: ReactNode }) {
  return (
    <div className={s.sec}>
      {heading ? <div className={s.h}>{heading}</div> : null}
      {children}
    </div>
  );
}
