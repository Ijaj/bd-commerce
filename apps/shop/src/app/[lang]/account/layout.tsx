import type { ReactNode } from 'react';
import { AccountCrumbs, AccountNav } from '~/features/account/AccountNav';
import { getCustomer } from '~/features/account/server';
import u from '~/features/account/ui.module.css';
import { type LangProps, routeParams } from '~/lib/lang';

/** Shared v2 account frame: crumbs, side nav, content. Logged-out visitors get the page's own redirect. */
export default async function AccountLayout({
  children,
  params,
}: LangProps & { children: ReactNode }) {
  const { lang } = await routeParams(params);
  const me = await getCustomer();
  if (!me) return <>{children}</>;
  return (
    <div className={`bdc-wrap ${u.page}`}>
      <AccountCrumbs lang={lang} />
      <div className={u.acct}>
        <AccountNav lang={lang} name={me.name} phone={me.phone} />
        <div className={u.stackLg}>{children}</div>
      </div>
    </div>
  );
}
