import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { Img, tintFor } from '~/components/Img';
import { EmptyState } from '~/components/States';
import { fetchCategoryTree } from '~/features/browse/api';
import s from '~/features/browse/Page.module.css';
import { categoryGlyph } from '~/features/shell/glyphs';
import { dict, pick } from '~/i18n';
import { alternatesFor, href } from '~/i18n/routing';
import { type LangProps, routeParams } from '~/lib/lang';

export const revalidate = 300;

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const { lang } = await routeParams(params);
  return {
    title: dict(lang).pages.categories,
    description: dict(lang).browse.allCategoriesBody,
    alternates: alternatesFor(lang, '/categories'),
  };
}

export default async function Page({ params }: LangProps) {
  const { lang } = await routeParams(params);
  const d = dict(lang);
  const tree = await fetchCategoryTree();
  return (
    <div className={`bdc-wrap ${s.page}`}>
      <Breadcrumb
        lang={lang}
        items={[{ label: d.common.home, href: href(lang, '/') }, { label: d.pages.categories }]}
      />
      <header className={s.pageTitle}>
        <h1 className={s.title}>{d.pages.categories}</h1>
        <p className={s.sub}>{d.v2.listing.categoriesSub}</p>
      </header>
      {tree.length === 0 ? (
        <EmptyState lang={lang} />
      ) : (
        <ul className={s.catGrid}>
          {tree.map((root) => (
            <li key={root.id} className={`${s.catTile} bdc-tint-${tintFor(root.slug)}`}>
              {root.image ? (
                <Img
                  className={s.tileImg}
                  image={root.image}
                  alt=""
                  sizes="(max-width: 767px) 50vw, 25vw"
                />
              ) : (
                <span className={s.tileArt} aria-hidden="true">
                  <Icon name={categoryGlyph(root)} size={120} />
                </span>
              )}
              <Link className={s.tileTitle} href={href(lang, `/c/${root.slug}`)}>
                {pick(lang, root.nameEn, root.nameBn)}
              </Link>
              {root.children.length > 0 ? (
                <div className={s.tileSubs}>
                  {root.children.slice(0, 4).map((c) => (
                    <Link key={c.id} href={href(lang, `/c/${c.slug}`)}>
                      {pick(lang, c.nameEn, c.nameBn)}
                    </Link>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
