import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '~/features/account/AuthShell';
import s from '~/features/account/account.module.css';
import { ResetForm } from '~/features/account/ResetForm';
import u from '~/features/account/ui.module.css';
import { dict } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).account.resetTitle,
    alternates: alternatesFor(lang, '/reset'),
    robots: { index: false },
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang).account;
  return (
    <AuthShell lang={lang} title={d.resetTitle}>
      <ResetForm lang={lang} />
      <p className={s.foot}>
        <Link className={u.link} href={href(lang, '/login')}>
          {d.backToLogin}
        </Link>
      </p>
    </AuthShell>
  );
}
