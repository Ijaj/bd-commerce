'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '~/components/Icon';
import { Img } from '~/components/Img';
import { LangToggle } from '~/components/shell/LangToggle';
import { Logo } from '~/components/shell/Logo';
import { toggleTheme } from '~/components/shell/ThemeToggle';
import { useSession } from '~/features/account/session';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import { telHref, whatsappHref } from '~/lib/site';
import type { CategoryNode, SiteStatus } from '~/lib/types';
import { categoryGlyph, tintClass } from './glyphs';
import s from './MobileMenu.module.css';
import { MENU_EVENT } from './menu';

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

/**
 * Mobile/tablet drawer (`openMenu()` / event `bdc:menu`): language + dark mode, category accordion, help links.
 * Esc, overlay tap or navigating closes it; focus is trapped while open and restored on close.
 */
export function MobileMenu({
  lang,
  site,
  tree = [],
}: {
  lang: Lang;
  site: SiteStatus | null;
  tree?: CategoryNode[];
}) {
  const d = dict(lang);
  const v = d.v2.shell;
  const pathname = usePathname();
  const { me } = useSession();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const aside = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const on = () => {
      returnTo.current = document.activeElement as HTMLElement | null;
      setDark(document.documentElement.dataset.theme === 'dark');
      setOpen(true);
    };
    window.addEventListener(MENU_EVENT, on);
    return () => window.removeEventListener(MENU_EVENT, on);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close on every navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.dataset.bdcMenu = '1';
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      delete document.body.dataset.bdcMenu;
      returnTo.current?.focus?.();
    };
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab' || !aside.current) return;
    const els = [...aside.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null,
    );
    const first = els[0];
    const last = els[els.length - 1];
    if (!first || !last) return;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const toggle = (id: string) =>
    setExpanded((cur) => {
      const n = new Set(cur);
      if (!n.delete(id)) n.add(id);
      return n;
    });

  const wa = whatsappHref(site?.contact);
  const hotline = site?.contact?.hotline;

  const renderNode = (c: CategoryNode, depth: number, idx: number) => {
    const label = pick(lang, c.nameEn, c.nameBn);
    const icon =
      depth === 0 ? (
        <span className={`bdc-tree__icon ${tintClass(idx)}`}>
          {c.icon ? (
            <Img image={c.icon} alt="" sizes="32px" className={s.treeImg} />
          ) : (
            <Icon name={categoryGlyph(c)} size={18} className="bdc-ic" />
          )}
        </span>
      ) : null;
    if (c.children.length === 0) {
      return (
        <li key={c.id}>
          <Link href={href(lang, `/c/${c.slug}`)}>
            {icon}
            {label}
          </Link>
        </li>
      );
    }
    const isOpen = expanded.has(c.id);
    return (
      <li key={c.id} className={isOpen ? 'is-expanded' : undefined}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`${label}: ${isOpen ? v.collapse : v.expand}`}
          onClick={() => toggle(c.id)}
        >
          {icon}
          <span className={s.label}>{label}</span>
          <Icon name="chevron-right" size={16} className="bdc-ic bdc-ic--sm" />
        </button>
        {isOpen ? (
          <ul>
            <li>
              <Link href={href(lang, `/c/${c.slug}`)}>
                {v.megaViewAll}: {label}
              </Link>
            </li>
            {c.children.map((x) => renderNode(x, depth + 1, 0))}
          </ul>
        ) : null}
      </li>
    );
  };

  const helpLink = (to: string, icon: IconName, text: string) => (
    <li>
      <Link href={href(lang, to)}>
        <Icon name={icon} size={20} className="bdc-ic" />
        <span>{text}</span>
      </Link>
    </li>
  );

  return (
    <>
      <div className={`bdc-overlay ${open ? 'is-open' : ''}`} onClick={close} aria-hidden="true" />
      <aside
        ref={aside}
        className={`bdc-drawer ${open ? 'is-open' : ''} ${s.drawer}`}
        aria-label={v.menu}
        aria-modal={open ? true : undefined}
        role="dialog"
        inert={!open}
        onKeyDown={onKey}
      >
        <div className="bdc-drawer__head">
          <Logo lang={lang} />
          <button
            ref={closeBtn}
            type="button"
            className="bdc-ibtn"
            aria-label={v.close}
            onClick={close}
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <div className="bdc-drawer__prefs">
          <span>{v.language}</span>
          <LangToggle lang={lang} />
        </div>
        <div className="bdc-drawer__prefs" style={{ paddingTop: 0 }}>
          <span id="bdc-dark-label">{v.darkMode}</span>
          <button
            type="button"
            className={`bdc-switch ${dark ? 'is-on' : ''}`}
            aria-pressed={dark}
            aria-labelledby="bdc-dark-label"
            onClick={() => {
              toggleTheme();
              setDark(document.documentElement.dataset.theme === 'dark');
            }}
          />
        </div>
        {tree.length > 0 ? (
          <div className="bdc-drawer__sec">
            <p className="bdc-drawer__h">{v.shopByCategory}</p>
            <ul className="bdc-tree">{tree.map((c, i) => renderNode(c, 0, i))}</ul>
          </div>
        ) : null}
        <div className="bdc-drawer__sec">
          <p className="bdc-drawer__h">{v.helpOrders}</p>
          <ul className="bdc-tree">
            {helpLink('/track', 'package', d.shell.trackOrder)}
            {helpLink('/offers', 'tag', v.offers)}
            {helpLink('/wishlist', 'heart', d.shell.wishlist)}
            {helpLink(me ? '/account' : '/login', 'user', me ? v.myAccount : d.shell.login)}
            {hotline ? (
              <li>
                <a href={telHref(hotline)}>
                  <Icon name="phone-call" size={20} className="bdc-ic" />
                  <span>
                    {v.hotlineLine} · {hotline}
                  </span>
                </a>
              </li>
            ) : null}
            {wa ? (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" size={20} className="bdc-ic" />
                  <span>{v.whatsapp}</span>
                </a>
              </li>
            ) : null}
          </ul>
        </div>
      </aside>
    </>
  );
}
