'use client';
import { Icon } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { openMenu } from './menu';

/** Hamburger in the mobile/tablet header; opens the drawer (`openMenu()` seam). */
export function MenuButton({ lang }: { lang: Lang }) {
  return (
    <button
      type="button"
      className="bdc-ibtn bdc-mob"
      aria-label={dict(lang).v2.shell.menu}
      aria-haspopup="dialog"
      onClick={openMenu}
    >
      <Icon name="menu" size={22} />
    </button>
  );
}
