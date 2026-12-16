import { Icon } from '~/components/Icon';
import { Reveal } from '~/components/v2/Reveal';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { whatsappHref } from '~/lib/site';
import type { ShopContact } from '~/lib/types';
import s from './CtaRow.module.css';
import { SignupCta } from './SignupCta';

/**
 * Closing call-to-action row: "Order on WhatsApp" (only when the shop has a WhatsApp number) and
 * "Create an account" (hidden once the visitor is logged in). Hides entirely when both are hidden.
 */
export function CtaRow({ lang, contact }: { lang: Lang; contact: ShopContact | undefined }) {
  const t = dict(lang).v2.home;
  const wa = whatsappHref(contact, t.waPrefill);
  return (
    <Reveal className={`bdc-wrap ${s.row}`} stagger>
      {wa ? (
        <div className={`${s.card} ${s.wa}`}>
          <span className={s.icon}>
            <Icon name="whatsapp" size={24} />
          </span>
          <h2 className={s.title}>{t.waTitle}</h2>
          <p className={s.body}>{t.waBody}</p>
          <a className="bdc-btn bdc-btn--light" href={wa} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" size={18} />
            {t.waButton}
          </a>
        </div>
      ) : null}
      <SignupCta lang={lang} signup={href(lang, '/signup')} login={href(lang, '/login')} />
    </Reveal>
  );
}
