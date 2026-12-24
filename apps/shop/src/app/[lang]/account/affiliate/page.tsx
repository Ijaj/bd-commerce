import type { Metadata } from 'next';
import { ErrorState } from '~/components/States';
import { PageHead } from '~/components/ui';
import { AccountShell } from '~/features/account/AccountShell';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import { AffiliateView } from '~/features/affiliate/AffiliateView';
import { dict } from '~/i18n';
import { alternatesFor } from '~/i18n/routing';
import { serverApi } from '~/lib/api';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).affiliate.title,
    alternates: alternatesFor(lang, '/account/affiliate'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const t = dict(lang).affiliate;
  const { me, cookie } = await requireCustomer(lang, '/account/affiliate');
  const r = await serverApi({ cookie }).GET('/v1/customer/affiliate');
  return (
    <AccountShell lang={lang} me={me} active="affiliate" crumb={t.title}>
      <SessionSeed me={me} />
      <PageHead title={t.title} />
      {r.response.ok && r.data ? (
        <AffiliateView lang={lang} initial={r.data} />
      ) : (
        <ErrorState lang={lang} body={t.loadError} />
      )}
    </AccountShell>
  );
}
