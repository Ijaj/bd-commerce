import type { Metadata } from 'next';
import { Breadcrumb } from '~/components/Breadcrumb';
import { getCustomer } from '~/features/account/server';
import u from '~/features/account/ui.module.css';
import { TrackForm } from '~/features/orders/TrackForm';
import { dict } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { getSite } from '~/lib/api';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).orders.trackTitle,
    alternates: alternatesFor(lang, '/track'),
    robots: { index: false, follow: false },
  };
}

export default async function Page({
  params,
  searchParams,
}: LangProps & { searchParams: Promise<{ order?: string }> }) {
  const { lang } = await routeParams(params);
  const { order } = await searchParams;
  const [me, site] = await Promise.all([getCustomer(), getSite()]);
  return (
    <div className={`bdc-wrap ${u.page}`}>
      <Breadcrumb
        lang={lang}
        items={[
          { label: dict(lang).v2.account.crumbHome, href: href(lang, '/') },
          { label: dict(lang).orders.trackTitle },
        ]}
      />
      <TrackForm
        lang={lang}
        initialOrderNo={order?.slice(0, 20) ?? ''}
        loggedIn={me !== null}
        contact={site?.contact}
      />
    </div>
  );
}
