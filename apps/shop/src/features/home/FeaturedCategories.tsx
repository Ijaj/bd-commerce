import Link from 'next/link';
import { Img } from '~/components/Img';
import { Rail, Reveal, SectionHead } from '~/components/ui';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import s from './FeaturedCategories.module.css';
import { readableOn } from './logic';

/**
 * Category rail for the categories the owner flagged "show on home" (Q15): round-cornered image
 * tile with the name underneath. Scrolls sideways (arrows on desktop). Without an image the tile
 * shows the first letter on the category's colour.
 */
export function FeaturedCategories({ items, lang }: { items: CategoryNode[]; lang: Lang }) {
  const d = dict(lang);
  if (items.length === 0) return null;
  return (
    <Reveal as="section" className={`wrap ${s.sec}`}>
      <SectionHead
        title={d.home.shopBy}
        href={href(lang, '/categories')}
        linkLabel={d.common.viewAll}
      />
      <Rail label={d.home.shopBy} itemWidth="96px" lang={lang}>
        {items.map((c) => {
          const name = pick(lang, c.nameEn, c.nameBn);
          return (
            <Link key={c.id} className={s.item} href={href(lang, `/c/${c.slug}`)}>
              <span className={s.icon} style={{ background: c.chipColor ?? undefined }}>
                {c.image ? (
                  <Img className={s.img} image={c.image} alt="" sizes="96px" placeholderRatio={1} />
                ) : (
                  <span className={s.letter} style={{ color: readableOn(c.chipColor) }}>
                    {name.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className={s.name}>{name}</span>
            </Link>
          );
        })}
      </Rail>
    </Reveal>
  );
}
