import Link from 'next/link';
import { Icon } from '~/components/Icon';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import s from './FeaturedBento.module.css';
import { glyphFor, tintAt } from './logic';

/**
 * Featured categories as a bento: one large tile and up to four small ones (desktop 4 columns, big
 * tile 2x2). Tiles use the category image when there is one, else a tinted glyph. With 3 or 4
 * categories the layout is 1 big + 2 tall; fewer than 3 hides the section.
 */
export function FeaturedBento({ items, lang }: { items: CategoryNode[]; lang: Lang }) {
  if (items.length < 3) return null;
  const d = dict(lang);
  const t = d.v2.home;
  const list = items.slice(0, items.length >= 5 ? 5 : 3);
  return (
    <Reveal as="section" className="bdc-wrap" aria-labelledby="h-feat">
      <SectionHead
        id="h-feat"
        title={t.featuredTitle}
        eyebrow={t.featuredSub}
        href={href(lang, '/categories')}
        linkLabel={t.featuredAll}
      />
      <div className={`${s.bento} ${list.length === 3 ? s.three : ''} bdc-reveal-kids`}>
        {list.map((c, i) => (
          <Link
            key={c.id}
            className={`${s.tile} ${c.image ? s.hasImg : tintAt(i)}`}
            href={href(lang, `/c/${c.slug}`)}
          >
            {c.image ? (
              // biome-ignore lint/performance/noImgElement: imgproxy already serves sized WebP
              <img
                className={s.img}
                src={c.image.url640}
                srcSet={`${c.image.url320} 320w, ${c.image.url640} 640w, ${c.image.url1200} 1200w`}
                sizes={
                  i === 0 ? '(min-width: 1100px) 600px, 100vw' : '(min-width: 1100px) 300px, 50vw'
                }
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <span className={s.title}>{pick(lang, c.nameEn, c.nameBn)}</span>
            <span className={s.go}>
              {t.featuredGo}
              <Icon name="arrow-right" size={16} />
            </span>
            {c.image ? null : (
              <span className={s.art} aria-hidden="true">
                <Icon name={glyphFor(c.slug, c.nameEn)} />
              </span>
            )}
          </Link>
        ))}
      </div>
    </Reveal>
  );
}
