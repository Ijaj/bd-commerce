import type { Metadata } from 'next';
import { AccountShell } from '~/features/account/AccountShell';
import { Dashboard } from '~/features/account/Dashboard';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import { dict } from '~/i18n';
import { alternatesFor } from '~/i18n/routing';
import { serverApi } from '~/lib/api';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).account.accountTitle,
    alternates: alternatesFor(lang, '/account'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang).account;
  const { me, cookie } = await requireCustomer(lang, '/account');
  // Only the first page is used for the "recent orders" card; a failure just hides the card.
  const r = await serverApi({ cookie }).GET('/v1/customer/orders', {
    params: { query: { page: 1 } },
  });
  const orders = r.response.ok && r.data ? r.data : null;
  return (
    <AccountShell lang={lang} me={me} active="dashboard" crumb={d.accountTitle}>
      <SessionSeed me={me} />
      <Dashboard lang={lang} me={me} orders={orders} />
    </AccountShell>
  );
}
