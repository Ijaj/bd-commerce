'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { IconButton } from '~/components/ui/Button';
import { DrawerSection } from '~/components/ui/DrawerParts';
import { Icon } from '~/components/ui/Icon';
import { Drawer } from '~/components/ui/Overlay';
import { kit } from '~/components/ui/strings';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { DrawerTree } from './DrawerTree';
import type { DrawerNode } from './drawer-nodes';
import { LangToggle } from './LangToggle';
import { Logo } from './Logo';
import s from './MobileMenu.module.css';
import { ThemeSwitch } from './ThemeToggle';

/** Hamburger + left drawer for phones and tablets: language, theme, category tree, help links. */
export function MobileMenu({
  lang,
  tree,
  hotline,
}: {
  lang: Lang;
  tree: DrawerNode[];
  hotline?: string;
}) {
  const d = dict(lang).shell;
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // biome-ignore lint/correctness/useExhaustiveDependencies: close on every navigation
  useEffect(() => setOpen(false), [pathname]);
  return (
    <>
      <IconButton
        className="mob"
        label={d.menu}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="menu" size={22} />
      </IconButton>
      <Drawer open={open} onClose={() => setOpen(false)} label={d.menu} lang={lang}>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: delegated clicks, a link inside closes the drawer even when it points at the current page */}
        <div
          className={s.body}
          onKeyDown={undefined}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false);
          }}
        >
          <div className={s.head}>
            <Logo lang={lang} />
            <IconButton label={kit(lang).close} onClick={() => setOpen(false)}>
              <Icon name="close" size={22} />
            </IconButton>
          </div>
          <div className={s.prefs}>
            <span>{d.language}</span>
            <LangToggle lang={lang} />
          </div>
          <div className={s.prefs}>
            <span>{d.darkMode}</span>
            <ThemeSwitch lang={lang} />
          </div>
          {tree.length > 0 ? (
            <DrawerSection heading={d.shopByCategory}>
              <DrawerTree nodes={tree} lang={lang} />
            </DrawerSection>
          ) : null}
          <DrawerSection heading={d.helpOrders}>
            <ul className={s.links}>
              <li>
                <a href={href(lang, '/track')}>
                  <Icon name="pkg" size={20} />
                  {d.trackOrder}
                </a>
              </li>
              <li>
                <a href={href(lang, '/offers')}>
                  <Icon name="tag" size={20} />
                  {d.offers}
                </a>
              </li>
              {hotline ? (
                <li>
                  <a href={`tel:${hotline.replace(/[^+\d]/g, '')}`}>
                    <Icon name="phone" size={20} />
                    {d.hotline} · {hotline}
                  </a>
                </li>
              ) : null}
            </ul>
          </DrawerSection>
        </div>
      </Drawer>
    </>
  );
}
