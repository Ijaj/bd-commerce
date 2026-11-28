import Link from 'next/link';
import { Img } from '~/components/Img';
import { Icon } from '~/components/ui/Icon';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { CategoryNode } from '~/lib/types';
import s from './CategoryMenu.module.css';

const url = (lang: Lang, c: CategoryNode) => href(lang, `/c/${c.slug}`);

/**
 * Desktop mega menu body (the header's "All categories" panel). Pure CSS: roots on the left,
 * the hovered / focused root's levels 2-4 on the right (the first root shows until another is
 * hovered). L2 = column headings, L3 = links, L4 = small indented list under its L3.
 * The header decides when the whole panel is visible.
 */
export function CategoryMenu({ tree, lang }: { tree: CategoryNode[]; lang: Lang }) {
  if (tree.length === 0) return null;
  const d = dict(lang);
  return (
    <div className={`wrap ${s.in}`}>
      <ul className={s.top}>
        {tree.map((c) => (
          <li key={c.id}>
            <Link className={s.root} href={url(lang, c)}>
              {c.icon ? <Img className={s.ico} image={c.icon} alt="" sizes="24px" /> : null}
              <span className={s.name}>{pick(lang, c.nameEn, c.nameBn)}</span>
              {c.children.length > 0 ? <Icon name="chevR" size={16} /> : null}
            </Link>
            {c.children.length > 0 ? (
              <div className={s.panel}>
                <div className={s.head}>
                  <span>{pick(lang, c.nameEn, c.nameBn)}</span>
                  <Link className={s.all} href={url(lang, c)}>
                    {d.common.viewAll}
                    <Icon name="chevR" size={14} />
                  </Link>
                </div>
                <div className={s.cols}>
                  {c.children.map((g) => (
                    <div key={g.id} className={s.col}>
                      <h4>
                        <Link href={url(lang, g)}>{pick(lang, g.nameEn, g.nameBn)}</Link>
                      </h4>
                      {g.children.length > 0 ? (
                        <ul>
                          {g.children.map((l) => (
                            <li key={l.id}>
                              <Link href={url(lang, l)}>{pick(lang, l.nameEn, l.nameBn)}</Link>
                              {l.children.length > 0 ? (
                                <ul>
                                  {l.children.map((x) => (
                                    <li key={x.id}>
                                      <Link href={url(lang, x)}>
                                        {pick(lang, x.nameEn, x.nameBn)}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
