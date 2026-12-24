import type { Metadata } from 'next';
import { ErrorState } from '~/components/States';
import { Button } from '~/components/ui';
import { AccountShell } from '~/features/account/AccountShell';
import { SessionSeed } from '~/features/account/SessionSeed';
import { requireCustomer } from '~/features/account/server';
import { OrderDetailView } from '~/features/orders/OrderDetailView';
import { dict, fmt } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { serverApi } from '~/lib/api';
import { localizeDigits } from '~/lib/format';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({
  params,
}: LangProps<{ orderNo: string }>): Promise<Metadata> {
  const { lang, orderNo } = await routeParams(params);
  return {
    title: fmt(dict(lang).orders.orderTitle, { no: orderNo }),
    alternates: alternatesFor(lang, `/account/orders/${orderNo}`),
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: LangProps<{ orderNo: string }>) {
  const { lang, orderNo } = await routeParams(params);
  const d = dict(lang).orders;
  const { me, cookie } = await requireCustomer(lang, `/account/orders/${orderNo}`);
  const r = await serverApi({ cookie }).GET('/v1/customer/orders/{orderNo}', {
    params: { path: { orderNo } },
  });
  if (r.response.ok && r.data) {
    return (
      <AccountShell
        lang={lang}
        me={me}
        active="orders"
        crumb={localizeDigits(orderNo, lang)}
        trail={{ label: d.listTitle, href: href(lang, '/account/orders') }}
      >
        <SessionSeed me={me} />
        <OrderDetailView lang={lang} o={r.data} />
      </AccountShell>
    );
  }
  const missing = r.response.status === 404;
  return (
    <AccountShell lang={lang} me={me} active="orders" crumb={d.listTitle}>
      <SessionSeed me={me} />
      <ErrorState
        lang={lang}
        title={missing ? d.notFound : undefined}
        body={missing ? d.notFoundBody : d.loadError}
        action={
          <Button variant="primary" href={href(lang, '/account/orders')}>
            {d.back}
          </Button>
        }
      />
    </AccountShell>
  );
}
