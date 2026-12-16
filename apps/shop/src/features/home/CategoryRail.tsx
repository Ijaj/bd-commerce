import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Icon } from '~/components/Icon';
import { Reveal } from '~/components/v2/Reveal';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import s from './CategoryRail.module.css';
import { glyphFor, tintAt } from './logic';

const MAX = 10;

/**
 * Round-corner icon rail ("Shop by category"): one scrolling row on phones, a single row of up to
 * ten on desktop. Uploaded category icons win; otherwise a glyph guessed from the name.
 */
export function CategoryRail({ items, lang }: { items: CategoryNode[]; lang: Lang }) {
  const d = dict(lang);
  const list = items.slice(0, MAX);
  if (list.length === 0) return null;
  return (
    <Reveal as="section" className="bdc-wrap" aria-label={d.home.shopBy}>
      <div className={s.rail} style={{ '--n': list.length } as CSSProperties}>
        {list.map((c, i) => {
          const name = pick(lang, c.nameEn, c.nameBn);
          return (
            <Link
              key={c.id}
              className={`${s.item} ${tintAt(i + 2)}`}
              href={href(lang, `/c/${c.slug}`)}
            >
              <span className={s.icon}>
                {c.icon ? (
                  // biome-ignore lint/performance/noImgElement: imgproxy already serves sized WebP
                  <img
                    src={c.icon.url320}
                    width={44}
                    height={44}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <Icon name={glyphFor(c.slug, c.nameEn)} size={30} />
                )}
              </span>
              <span className={s.name}>{name}</span>
            </Link>
          );
        })}
      </div>
    </Reveal>
  );
}
