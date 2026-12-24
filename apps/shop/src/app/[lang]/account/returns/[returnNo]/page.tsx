import type { Metadata } from 'next';
import { ErrorState } from '~/components/States';
import { Button } from '~/components/ui';
import { AccountShell } from '~/features/account/AccountShell';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import { ReturnDetailView } from '~/features/returns/ReturnDetailView';
import { dict, fmt } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { serverApi } from '~/lib/api';
import { localizeDigits } from '~/lib/format';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({
  params,
}: LangProps<{ returnNo: string }>): Promise<Metadata> {
  const { lang, returnNo } = await routeParams(params);
  return {
    title: fmt(dict(lang).returns.returnTitle, { no: returnNo }),
    alternates: alternatesFor(lang, `/account/returns/${returnNo}`),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: LangProps<{ returnNo: string }>) {
  const { lang, returnNo } = await routeParams(params);
  const d = dict(lang).returns;
  const { me, cookie } = await requireCustomer(lang, `/account/returns/${returnNo}`);
  const r = await serverApi({ cookie }).GET('/v1/customer/returns/{returnNo}', {
    params: { path: { returnNo } },
  });
  if (r.response.ok && r.data) {
    return (
      <AccountShell
        lang={lang}
        me={me}
        active="returns"
        crumb={localizeDigits(returnNo, lang)}
        trail={{ label: d.listTitle, href: href(lang, '/account/returns') }}
      >
        <SessionSeed me={me} />
        <ReturnDetailView lang={lang} r={r.data} />
      </AccountShell>
    );
  }
  const missing = r.response.status === 404;
  return (
    <AccountShell lang={lang} me={me} active="returns" crumb={d.listTitle}>
      <SessionSeed me={me} />
      <ErrorState
        lang={lang}
        title={missing ? d.notFound : undefined}
        body={missing ? d.notFoundBody : d.loadError}
        action={
          <Button variant="primary" href={href(lang, '/account/returns')}>
            {d.back}
          </Button>
        }
      />
    </AccountShell>
  );
}
