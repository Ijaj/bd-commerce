import type { Metadata } from 'next';
import { Breadcrumb } from '~/components/Breadcrumb';
import { ErrorState } from '~/components/States';
import { Icon, SectionHead } from '~/components/ui';
import { fetchFlashSales, fetchPublicCoupons } from '~/features/promotions/api';
import { CouponsSection } from '~/features/promotions/CouponsSection';
import { FlashSaleBlock } from '~/features/promotions/FlashSales';
import s from '~/features/promotions/Offers.module.css';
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
  const t = dict(lang).promos.offers;
  const crumbs = [{ label: dict(lang).common.home, href: href(lang, '/') }, { label: t.title }];
  const [flash, coupons] = await Promise.all([fetchFlashSales(), fetchPublicCoupons()]);
  if (!flash && !coupons) {
    return (
      <div className={`wrap ${s.page}`}>
        <Breadcrumb lang={lang} items={crumbs} />
        <h1 className={s.heroTitle}>{t.title}</h1>
        <ErrorState lang={lang} body={t.loadError} />
      </div>
    );
  }
  const live = flash?.live ?? [];
  const upcoming = flash?.upcoming ?? [];
  return (
    <div className={`wrap ${s.page}`}>
      <Breadcrumb lang={lang} items={crumbs} />
      <header className={s.hero}>
        <span className={s.eyebrow}>
          <Icon name="bolt" size={14} />
          {t.eyebrow}
        </span>
        <h1 className={s.heroTitle}>{t.heroTitle}</h1>
        <p className={s.heroBody}>{t.heroBody}</p>
      </header>
      <CouponsSection
        lang={lang}
        initial={coupons ?? []}
        nextPath="/offers"
        heading={t.couponsTitle}
        sub={t.couponsSub}
        empty={t.couponsEmpty}
      />
      {/* the header's "Flash sale" link points here */}
      <div id="flash" className={s.sec}>
        {live.length > 0 ? (
          live.map((sale) => <FlashSaleBlock key={sale.id} sale={sale} lang={lang} />)
        ) : (
          <section className={s.sec} aria-label={t.flashTitle}>
            <SectionHead title={t.flashTitle} />
            <p className={s.muted}>{t.flashEmpty}</p>
          </section>
        )}
      </div>
      {upcoming.length > 0 ? (
        <section className={s.sec} aria-label={t.upcomingTitle}>
          <SectionHead title={t.upcomingTitle} />
          {upcoming.map((sale) => (
            <FlashSaleBlock key={sale.id} sale={sale} lang={lang} upcoming max={6} />
          ))}
        </section>
      ) : null}
    </div>
  );
}
