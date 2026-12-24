'use client';
import { type ReactNode, useId, useState } from 'react';
import s from './Accordion.module.css';
import { cx } from './cx';
import { Icon } from './Icon';

export type AccordionItem = { id: string; title: ReactNode; content: ReactNode };

/**
 * Disclosure list. Buttons carry aria-expanded/aria-controls; panels animate open (grid rows 0fr -> 1fr).
 * `multiple` lets several stay open; `defaultOpen` = ids open at first render.
 */
export function Accordion({
  items,
  defaultOpen = [],
  multiple = false,
  className,
}: {
  items: AccordionItem[];
  defaultOpen?: string[];
  multiple?: boolean;
  className?: string;
}) {
  const uid = useId();
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const toggle = (id: string) =>
    setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : multiple ? [...o, id] : [id]));
  return (
    <div className={cx(s.acc, className)}>
      {items.map((it) => {
        const on = open.includes(it.id);
        return (
          <div key={it.id} className={cx(s.item, on && s.isOpen)}>
            <h3 className={s.h}>
              <button
                type="button"
                className={s.btn}
                aria-expanded={on}
                aria-controls={`${uid}-${it.id}`}
                onClick={() => toggle(it.id)}
              >
                {it.title}
                <Icon name="chevD" size={20} />
              </button>
            </h3>
            <div className={s.wrap} id={`${uid}-${it.id}`} role="region" inert={!on}>
              <div className={s.panel}>{it.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
