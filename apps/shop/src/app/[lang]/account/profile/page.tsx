import type { Metadata } from 'next';
import s from '~/features/account/account.module.css';
import { PasswordForm } from '~/features/account/PasswordForm';
import { ProfileForm } from '~/features/account/ProfileForm';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import u from '~/features/account/ui.module.css';
import { dict } from '~/i18n';
import { alternatesFor } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).account.profile,
    alternates: alternatesFor(lang, '/account/profile'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang).account;
  const { me } = await requireCustomer(lang, '/account/profile');
  return (
    <>
      <SessionSeed me={me} />
      <h1 className={u.title}>{d.profile}</h1>
      <div className={s.home}>
        <section className={s.panel} aria-labelledby="acc-profile">
          <h2 id="acc-profile">{d.profile}</h2>
          <ProfileForm lang={lang} me={me} />
        </section>
        <section className={s.panel} aria-labelledby="acc-pw">
          <h2 id="acc-pw">{d.passwordSection}</h2>
          <PasswordForm lang={lang} />
        </section>
      </div>
    </>
  );
}
