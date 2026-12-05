import Link from 'next/link';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { dict, type Lang, pick } from '~/i18n';
import { href } from '~/i18n/routing';
import type { BrandCard } from '~/lib/types';
import s from './Brands.module.css';

const MIN_FOR_MARQUEE = 5;
const ROW_MIN = 14;

function Logo({ b, lang }: { b: BrandCard; lang: Lang }) {
  const name = pick(lang, b.nameEn, b.nameBn);
  return b.logo ? (
    // biome-ignore lint/performance/noImgElement: imgproxy already serves sized WebP
    <img
      src={b.logo.url320}
      width={b.logo.width}
      height={b.logo.height}
      alt={name}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <span className={s.text}>{name}</span>
  );
}

/**
 * Top brands: a slow marquee of logo tiles (text tile when a brand has no logo). Each links to
 * the search filtered by brand. Hidden with no brands; a static wrapped row for very few.
 */
export function Brands({ brands, lang }: { brands: BrandCard[]; lang: Lang }) {
  if (brands.length === 0) return null;
  const t = dict(lang).v2.home;
  const url = (b: BrandCard) => href(lang, `/search?brand=${encodeURIComponent(b.slug)}`);
  const marquee = brands.length >= MIN_FOR_MARQUEE;
  // Repeat short lists so one half of the track is wider than a desktop screen (seamless loop).
  const reps = Math.max(1, Math.ceil(ROW_MIN / brands.length));
  const half = Array.from({ length: reps }, (_, r) =>
    brands.map((b, k) => ({ b, key: `${r}-${k}`, first: r === 0 })),
  ).flat();

  return (
    <Reveal as="section" aria-labelledby="h-brands">
      <div className="bdc-wrap">
        <SectionHead id="h-brands" title={t.brandsTitle} />
      </div>
      {marquee ? (
        <div className={s.marquee}>
          <div className={s.track}>
            {half.map(({ b, key, first }) => (
              <Link
                key={key}
                className={`${s.brand} ${first ? '' : s.dupLink}`}
                href={url(b)}
                tabIndex={first ? 0 : -1}
                aria-hidden={first ? undefined : true}
              >
                <Logo b={b} lang={lang} />
              </Link>
            ))}
            <span className={s.dupWrap} aria-hidden="true">
              {half.map(({ b, key }) => (
                <span key={key} className={s.brand}>
                  <Logo b={b} lang={lang} />
                </span>
              ))}
            </span>
          </div>
        </div>
      ) : (
        <div className={`bdc-wrap ${s.static}`}>
          {brands.map((b) => (
            <Link key={b.id} className={s.brand} href={url(b)}>
              <Logo b={b} lang={lang} />
            </Link>
          ))}
        </div>
      )}
    </Reveal>
  );
}
