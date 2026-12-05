import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import s from '~/features/account/account.module.css';
import { LoginForm } from '~/features/account/LoginForm';
import { safeNext } from '~/features/account/lib';
import { getCustomer } from '~/features/account/server';
import u from '~/features/account/ui.module.css';
import { dict } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).account.loginTitle,
    alternates: alternatesFor(lang, '/login'),
    robots: { index: false },
  };
}

export default async function Page({
  params,
  searchParams,
}: LangProps & { searchParams: Promise<{ next?: string | string[] }> }) {
  const { lang } = await routeParams(params);
  const d = dict(lang).account;
  const next = safeNext((await searchParams).next, href(lang, '/account'));
  if (await getCustomer()) redirect(next);

  const qs = next === href(lang, '/account') ? '' : `?next=${encodeURIComponent(next)}`;
  return (
    <div className="wrap page">
      <div className={s.card}>
        <h1>{d.loginTitle}</h1>
        <p className={s.intro}>{d.loginIntro}</p>
        <LoginForm lang={lang} next={next} />
        <p className={s.foot}>
          {d.noAccount}{' '}
          <Link className={u.link} href={`${href(lang, '/signup')}${qs}`}>
            {d.signupLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
