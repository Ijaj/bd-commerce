'use client';
import Link from 'next/link';
import { type KeyboardEvent, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Icon } from '~/components/Icon';
import { Img } from '~/components/Img';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import { categoryGlyph, tintClass } from './glyphs';
import s from './MegaMenu.module.css';

const name = (lang: Lang, c: CategoryNode) => pick(lang, c.nameEn, c.nameBn);
const url = (lang: Lang, c: CategoryNode) => href(lang, `/c/${c.slug}`);

/** Splits L2 groups into `n` columns, keeping order and balancing by link count. */
export function splitColumns(groups: CategoryNode[], n: number): CategoryNode[][] {
  const cols: CategoryNode[][] = Array.from({ length: n }, () => []);
  const load = new Array<number>(n).fill(0);
  const weight = (g: CategoryNode) => 2 + g.children.reduce((a, c) => a + 1 + c.children.length, 0);
  for (const g of groups) {
    let k = 0;
    for (let i = 1; i < n; i++) if ((load[i] ?? 0) < (load[k] ?? 0)) k = i;
    cols[k]?.push(g);
    load[k] = (load[k] ?? 0) + weight(g);
  }
  return cols;
}

/**
 * "All categories" button + mega panel (desktop). Top-level list on the left; hovering/focusing one shows its
 * L2 headings, L3 links and L4 sub-links; promo tile on the right. Opens on hover/click, closes on Esc,
 * leaving the menu, or following a link.
 */
export function MegaMenu({ tree, lang }: { tree: CategoryNode[]; lang: Lang }) {
  const d = dict(lang);
  const v = d.v2.shell;
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const close = useCallback(() => {
    cancel();
    setOpen(false);
  }, [cancel]);
  const show = () => {
    cancel();
    setOpen(true);
  };
  const later = () => {
    cancel();
    timer.current = setTimeout(() => setOpen(false), 160);
  };
  useEffect(() => cancel, [cancel]);
  // Esc closes even when the menu is only hovered (focus still on the page)
  useEffect(() => {
    if (!open) return;
    const on = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, [open, close]);

  const active = tree.find((c) => c.id === activeId) ?? tree[0];
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      close();
      btn.current?.focus();
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover intent wrapper; the button inside is the keyboard control
    <div
      ref={wrap}
      className={s.cats}
      onMouseEnter={show}
      onMouseLeave={later}
      onKeyDown={onKey}
      onBlur={(e) => {
        const to = e.relatedTarget as Node | null;
        if (to && !wrap.current?.contains(to)) close();
      }}
    >
      <button
        ref={btn}
        type="button"
        className={s.catbtn}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="grid" size={16} />
        {v.allCategories}
        <Icon name="chevron-down" size={16} />
      </button>
      <div id={panelId} className={`${s.mega} ${open ? s.open : ''}`} inert={!open}>
        <div className={`bdc-wrap ${s.in}`}>
          <ul className={s.top} aria-label={v.megaTop}>
            {tree.map((c, i) => (
              <li key={c.id}>
                <Link
                  href={url(lang, c)}
                  className={c.id === active?.id ? s.on : undefined}
                  onMouseEnter={() => setActiveId(c.id)}
                  onFocus={() => setActiveId(c.id)}
                  onClick={close}
                >
                  <span className={`${s.ti} ${tintClass(i)}`}>
                    {c.icon ? (
                      <Img image={c.icon} alt="" sizes="24px" className={s.tiImg} />
                    ) : (
                      <Icon name={categoryGlyph(c)} size={18} />
                    )}
                  </span>
                  <span className={s.tn}>{name(lang, c)}</span>
                  {c.children.length > 0 ? <Icon name="chevron-right" size={16} /> : null}
                </Link>
              </li>
            ))}
          </ul>
          {active ? <Cols node={active} lang={lang} onGo={close} /> : null}
          <Link href={href(lang, '/offers')} className={s.promo} onClick={close}>
            <span className={s.pe}>{v.promoEyebrow}</span>
            <span className={s.pt}>{v.promoTitle}</span>
            <span className={s.pg}>
              {v.promoGo}
              <Icon name="arrow-right" size={16} />
            </span>
            <span className={s.art} aria-hidden="true">
              <Icon name="tag" size={120} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function Cols({ node, lang, onGo }: { node: CategoryNode; lang: Lang; onGo: () => void }) {
  const v = dict(lang).v2.shell;
  if (node.children.length === 0) {
    return (
      <div className={`${s.cols} ${s.single}`}>
        <Link className={s.all} href={url(lang, node)} onClick={onGo}>
          {v.megaViewAll}: {name(lang, node)}
          <Icon name="arrow-right" size={16} />
        </Link>
      </div>
    );
  }
  const cols = splitColumns(node.children, 3);
  return (
    <div className={s.cols}>
      {cols.map((col, i) => (
        <div key={col[0]?.id ?? `empty-${i}`} className={s.col}>
          {i === 0 ? (
            <Link className={s.all} href={url(lang, node)} onClick={onGo}>
              {v.megaViewAll}: {name(lang, node)}
              <Icon name="arrow-right" size={16} />
            </Link>
          ) : null}
          {col.map((g) => (
            <div key={g.id}>
              <h4>
                <Link href={url(lang, g)} onClick={onGo}>
                  {name(lang, g)}
                </Link>
              </h4>
              {g.children.length > 0 ? (
                <ul>
                  {g.children.map((l) => (
                    <li key={l.id}>
                      <Link href={url(lang, l)} onClick={onGo}>
                        {name(lang, l)}
                      </Link>
                      {l.children.length > 0 ? (
                        <ul>
                          {l.children.map((x) => (
                            <li key={x.id}>
                              <Link href={url(lang, x)} onClick={onGo}>
                                {name(lang, x)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
