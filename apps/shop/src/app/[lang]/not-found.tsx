'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '~/components/Icon';
import s from '~/features/pages/states.module.css';
import { dict } from '~/i18n';
import { href, langFromPathname } from '~/i18n/routing';

// not-found.tsx gets no route params, so the language comes from the browser path.
export default function NotFound() {
  const lang = langFromPathname(usePathname());
  const d = dict(lang);
  const v = d.v2.listing;
  return (
    <div className="bdc-wrap">
      <section className={s.card}>
        <span className={s.n} aria-hidden="true">
          {lang === 'bn' ? '৪০৪' : '404'}
        </span>
        <h1 className={s.title}>{v.notFoundTitle}</h1>
        <p className={s.body}>{v.notFoundBody}</p>
        <form className={s.search} action={href(lang, '/search')} method="get" role="search">
          <Icon name="search" size={20} />
          <input name="q" placeholder={v.searchProducts} aria-label={v.searchProducts} />
        </form>
        <div className={s.actions}>
          <Link className="bdc-btn bdc-btn--primary" href={href(lang, '/')}>
            {d.common.backHome}
          </Link>
          <Link className="bdc-btn" href={href(lang, '/offers')}>
            {v.seeOffers}
          </Link>
        </div>
      </section>
    </div>
  );
}
