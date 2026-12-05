'use client';
import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { useSession } from '~/features/account/session';
import { dict, type Lang } from '~/i18n';
import s from './CtaRow.module.css';

/** "Create an account" card (C103). Hidden once the customer session is known to be logged in. */
export function SignupCta({ lang, signup, login }: { lang: Lang; signup: string; login: string }) {
  const t = dict(lang).v2.home;
  const { me } = useSession();
  if (me) return null;
  return (
    <div className={`${s.card} ${s.acc}`}>
      <span className={`${s.icon} ${s.accIcon}`}>
        <Icon name="user" size={24} />
      </span>
      <h2 className={s.title}>{t.accTitle}</h2>
      <p className={s.body}>{t.accBody}</p>
      <Link className="bdc-btn bdc-btn--primary" href={signup}>
        {t.accButton}
      </Link>
      <Link className={s.login} href={login}>
        {t.accLogin}
      </Link>
    </div>
  );
}
