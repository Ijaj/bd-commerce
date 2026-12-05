'use client';
import { useRouter } from 'next/navigation';
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Icon } from '~/components/Icon';
import { type Lang, pick } from '~/i18n';
import { formatPrice } from '~/lib/format';
import s from './SearchBox.module.css';
import type { Suggest } from './types';

type Labels = {
  placeholder: string;
  search: string;
  suggestions: string;
  products: string;
  categories: string;
  brands: string;
  none: string;
  all: string; // "See all results for “{q}”"
  popular: string;
  chips: string[];
};

/** Wraps the part of `text` that matches `q` in <mark> (case-insensitive, first match). */
function highlight(text: string, q: string): ReactNode {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

type Row = { id: string; href: string; node: ReactNode };

const prefix = (lang: Lang) => (lang === 'bn' ? '/bn' : '');
const DEBOUNCE_MS = 200;

/**
 * Header search with autocomplete (combobox pattern). Works as a plain GET form without JS.
 * v2: pill box (`bdc-search` look) + panel with popular chips on focus and product/category/brand suggestions.
 * `submitLabel` renders the primary button (visible from 1100 px, where the board shows it).
 */
export function SearchBox({
  lang,
  labels,
  submitLabel,
  className,
}: {
  lang: Lang;
  labels: Labels;
  submitLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const id = useId();
  const listId = `${id}-list`;
  const [value, setValue] = useState('');
  const [data, setData] = useState<Suggest | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const wrap = useRef<HTMLFormElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 2) {
      setData(null);
      setOpen(false);
      return;
    }
    const ctl = new AbortController();
    const mine = ++seq.current;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/v1/public/search/suggest?q=${encodeURIComponent(q)}`, {
          signal: ctl.signal,
        });
        if (!res.ok || mine !== seq.current) return;
        setData((await res.json()) as Suggest);
        setActive(-1);
        setOpen(true);
      } catch {
        // aborted or offline: keep the plain form working
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [value]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const base = prefix(lang);
  const rows: Row[] = [];
  const sections: { title: string; rows: Row[] }[] = [];
  if (data) {
    const mk = (title: string, list: Row[]) => {
      if (list.length) {
        sections.push({ title, rows: list });
        rows.push(...list);
      }
    };
    mk(
      labels.products,
      data.products.map((p) => ({
        id: `p-${p.slug}`,
        href: `${base}/p/${p.slug}`,
        node: (
          <>
            <span className={s.thumb}>
              {p.image ? (
                // biome-ignore lint/performance/noImgElement: tiny imgproxy thumbnail
                <img src={p.image.url320} alt="" width={44} height={44} loading="lazy" />
              ) : (
                <Icon name="package" size={20} />
              )}
            </span>
            <span className={s.t}>{highlight(pick(lang, p.titleEn, p.titleBn), value.trim())}</span>
            <span className={s.pr}>{formatPrice(p.priceP, lang)}</span>
          </>
        ),
      })),
    );
    mk(
      labels.categories,
      data.categories.map((c) => ({
        id: `c-${c.slug}`,
        href: `${base}/c/${c.slug}`,
        node: (
          <>
            <span className={s.thumb}>
              <Icon name="grid" size={18} />
            </span>
            <span className={s.t}>{pick(lang, c.nameEn, c.nameBn)}</span>
          </>
        ),
      })),
    );
    mk(
      labels.brands,
      data.brands.map((b) => ({
        id: `b-${b.slug}`,
        href: `${base}/search?brand=${encodeURIComponent(b.slug)}`,
        node: (
          <>
            <span className={s.thumb}>
              <Icon name="tag" size={18} />
            </span>
            <span className={s.t}>{pick(lang, b.nameEn, b.nameBn)}</span>
          </>
        ),
      })),
    );
  }
  const q = value.trim();
  const allRow: Row = {
    id: 'all',
    href: `${base}/search?q=${encodeURIComponent(q)}`,
    node: <span className={s.all}>{labels.all.replace('{q}', q)}</span>,
  };
  const all = [...rows, allRow];

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && data) {
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % all.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a <= 0 ? all.length - 1 : a - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      setOpen(false);
      router.push(all[active]?.href ?? allRow.href);
    }
  };

  const expanded = open && data !== null;
  const showPopular = focused && value.trim().length < 2 && labels.chips.length > 0;
  const onBlur = (e: FocusEvent<HTMLFormElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };
  return (
    <form
      ref={wrap}
      className={`${s.search} ${expanded || showPopular ? s.isOpen : ''} ${className ?? ''}`}
      role="search"
      action={`${base}/search`}
      method="get"
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <div className={s.box}>
        <Icon name="search" size={20} />
        <input
          className={s.input}
          type="search"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          onFocus={() => data && setOpen(true)}
          placeholder={labels.placeholder}
          aria-label={labels.search}
          autoComplete="off"
          role="combobox"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={expanded && active >= 0 ? `${id}-o${active}` : undefined}
        />
        {submitLabel ? (
          <button type="submit" className={`bdc-btn bdc-btn--primary bdc-btn--sm ${s.btn}`}>
            {submitLabel}
          </button>
        ) : null}
      </div>
      {showPopular && !expanded ? (
        <div className={s.panel}>
          <p className={s.h}>{labels.popular}</p>
          <div className={s.chips}>
            {labels.chips.map((c) => (
              <a
                key={c}
                className="bdc-chip"
                href={`${base}/search?q=${encodeURIComponent(c)}`}
                onClick={() => setFocused(false)}
              >
                <Icon name="search" size={14} />
                {c}
              </a>
            ))}
          </div>
        </div>
      ) : null}
      {expanded ? (
        <div className={s.panel}>
          <div id={listId} role="listbox" aria-label={labels.suggestions}>
            {rows.length === 0 ? <p className={s.none}>{labels.none}</p> : null}
            {(() => {
              let i = 0;
              return sections.map((sec) => (
                <div key={sec.title} role="group" aria-label={sec.title}>
                  <p className={s.sec} aria-hidden="true">
                    {sec.title}
                  </p>
                  {sec.rows.map((r) => {
                    const idx = i++;
                    return (
                      <div
                        key={r.id}
                        id={`${id}-o${idx}`}
                        role="option"
                        tabIndex={-1}
                        aria-selected={idx === active}
                        className={`${s.opt} ${idx === active ? s.on : ''}`}
                      >
                        <a href={r.href} onClick={() => setOpen(false)} tabIndex={-1}>
                          {r.node}
                        </a>
                      </div>
                    );
                  })}
                </div>
              ));
            })()}
            <div
              id={`${id}-o${rows.length}`}
              role="option"
              tabIndex={-1}
              aria-selected={active === rows.length}
              className={`${s.opt} ${active === rows.length ? s.on : ''}`}
            >
              <a href={allRow.href} onClick={() => setOpen(false)} tabIndex={-1}>
                {allRow.node}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </form>
  );
}
