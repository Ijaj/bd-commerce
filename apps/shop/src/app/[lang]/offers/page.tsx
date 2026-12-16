import type { Metadata } from 'next';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { ErrorState } from '~/components/States';
import { SectionHead } from '~/components/v2/SectionHead';
import { fetchFlashSales, fetchPublicCoupons } from '~/features/promotions/api';
import { CouponsSection } from '~/features/promotions/CouponsSection';
import { FlashSaleBlock } from '~/features/promotions/FlashSales';
import s from '~/features/promotions/offers.module.css';
import { dict } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).pages.offers,
    description: dict(lang).promos.offers.intro,
    alternates: alternatesFor(lang, '/offers'),
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang);
  const t = d.promos.offers;
  const v = d.v2.listing;
  const [flash, coupons] = await Promise.all([fetchFlashSales(), fetchPublicCoupons()]);
  const crumbs = [{ label: d.common.home, href: href(lang, '/') }, { label: t.title }];
  const hero = (
    <header className={s.hero}>
      <span className={s.eyebrow}>
        <Icon name="sparkle" size={16} />
        {v.offersEyebrow}
      </span>
      <h1>{t.title}</h1>
      <p>{t.intro}</p>
    </header>
  );
  if (!flash && !coupons) {
    return (
      <div className={`bdc-wrap ${s.page}`}>
        <Breadcrumb lang={lang} items={crumbs} />
        {hero}
        <ErrorState lang={lang} body={t.loadError} />
      </div>
    );
  }
  const live = flash?.live ?? [];
  const upcoming = flash?.upcoming ?? [];
  return (
    <div className={`bdc-wrap ${s.page}`}>
      <Breadcrumb lang={lang} items={crumbs} />
      {hero}
      <div className={s.coupons}>
        <CouponsSection
          lang={lang}
          initial={coupons ?? []}
          nextPath="/offers"
          heading={t.couponsTitle}
          empty={t.couponsEmpty}
        />
      </div>
      {live.length > 0 ? (
        live.map((sale) => <FlashSaleBlock key={sale.id} sale={sale} lang={lang} />)
      ) : (
        <section className={s.sec} aria-label={t.flashTitle}>
          <SectionHead title={t.flashTitle} />
          <p className={s.empty}>{t.flashEmpty}</p>
        </section>
      )}
      {upcoming.length > 0 ? (
        <section className={s.sec} aria-label={t.upcomingTitle}>
          <SectionHead title={t.upcomingTitle} />
          {upcoming.map((sale) => (
            <FlashSaleBlock key={sale.id} sale={sale} lang={lang} upcoming max={8} />
          ))}
        </section>
      ) : null}
    </div>
  );
}
