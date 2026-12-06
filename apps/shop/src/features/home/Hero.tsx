import Link from 'next/link';
import { Icon, type IconName } from '~/components/Icon';
import { dict, type Lang } from '~/i18n';
import { href } from '~/i18n/routing';
import { Carousel } from './Carousel';
import s from './Hero.module.css';
import { slideLink } from './logic';
import type { HomeSlide } from './types';

function SideTile({ slide, lang }: { slide: HomeSlide; lang: Lang }) {
  const link = slideLink(lang, slide.linkUrl);
  const body = (
    <>
      {/* biome-ignore lint/performance/noImgElement: imgproxy already serves sized WebP */}
      <img
        className={s.tileImg}
        src={slide.desktop.url640}
        srcSet={`${slide.desktop.url320} 320w, ${slide.desktop.url640} 640w`}
        sizes="320px"
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className={s.tileTitle}>{slide.title}</span>
    </>
  );
  if (!link) return <div className={`${s.tile} ${s.imgTile}`}>{body}</div>;
  return link.external ? (
    <a className={`${s.tile} ${s.imgTile}`} href={link.href} rel="noopener noreferrer">
      {body}
    </a>
  ) : (
    <Link className={`${s.tile} ${s.imgTile}`} href={link.href}>
      {body}
    </Link>
  );
}

function StaticTile({
  to,
  tint,
  eyebrow,
  title,
  go,
  art,
}: {
  to: string;
  tint: string;
  eyebrow: string;
  title: string;
  go: string;
  art: IconName;
}) {
  return (
    <Link className={`${s.tile} ${tint}`} href={to}>
      <span className={s.tileEyebrow}>{eyebrow}</span>
      <span className={s.tileTitle}>{title}</span>
      <span className={s.tileGo}>
        {go}
        <Icon name="arrow-right" size={16} />
      </span>
      <span className={s.tileArt} aria-hidden="true">
        <Icon name={art} />
      </span>
    </Link>
  );
}

/** CSS-only gradient hero used when the owner has no live carousel slides (still the LCP element). */
function Fallback({ lang }: { lang: Lang }) {
  const t = dict(lang).v2.home;
  return (
    <div className={s.fallback}>
      <div className={s.copy}>
        <span className={s.eyebrow}>
          <Icon name="sparkle" size={14} />
          {t.heroEyebrow}
        </span>
        <p className={s.title}>{t.heroTitle}</p>
        <p className={s.sub}>{t.heroSub}</p>
        <div className={s.ctas}>
          <Link className="bdc-btn bdc-btn--light" href={href(lang, '/offers')}>
            {t.heroOffers}
          </Link>
          <Link className="bdc-btn bdc-btn--on-deep" href={href(lang, '/categories')}>
            {t.heroBrowse}
          </Link>
        </div>
      </div>
      <div className={s.art} aria-hidden="true">
        <span className={`${s.orb} ${s.orbA}`}>
          <Icon name="shirt" />
        </span>
        <span className={`${s.orb} ${s.orbB}`}>
          <Icon name="smartphone" />
        </span>
        <span className={`${s.orb} ${s.orbC}`}>
          <Icon name="pot" />
        </span>
      </div>
    </div>
  );
}

/**
 * Hero: carousel from the admin's slides (progress bars, swipe, 6 s autoplay) with slides 2 and 3
 * repeated as side tiles on desktop when there are at least three. No slides: gradient fallback.
 */
export function Hero({ slides, lang }: { slides: HomeSlide[]; lang: Lang }) {
  const d = dict(lang);
  const t = d.v2.home;
  const tiles = slides.length >= 3 ? slides.slice(1, 3) : [];
  const side =
    tiles.length > 0 ? (
      tiles.map((sl) => <SideTile key={sl.id} slide={sl} lang={lang} />)
    ) : slides.length === 0 ? (
      <>
        <StaticTile
          to={href(lang, '/track')}
          tint="bdc-tint-teal"
          eyebrow={t.tileTrackEyebrow}
          title={t.tileTrackTitle}
          go={t.tileTrackGo}
          art="package"
        />
        <StaticTile
          to={href(lang, '/signup')}
          tint="bdc-tint-amber"
          eyebrow={t.tileJoinEyebrow}
          title={t.tileJoinTitle}
          go={t.tileJoinGo}
          art="tag"
        />
      </>
    ) : null;

  return (
    <section className={`bdc-wrap ${s.hero} ${side ? s.hasSide : ''}`} aria-label={d.home.featured}>
      {slides.length > 0 ? (
        <Carousel
          slides={slides}
          lang={lang}
          labels={{
            region: d.home.promo,
            prev: d.home.prev,
            next: d.home.next,
            pause: d.home.pause,
            play: d.home.play,
            goTo: d.home.goTo,
            slideOf: d.home.slideOf,
          }}
        />
      ) : (
        <Fallback lang={lang} />
      )}
      {side ? <div className={s.side}>{side}</div> : null}
    </section>
  );
}
