'use client';
import { type CSSProperties, type ReactNode, useRef } from 'react';
import { Img, tintFor } from '~/components/Img';
import type { ProductImage } from '~/features/browse/types';
import { dict, fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './product.module.css';

const SIZES = '(max-width: 767px) 100vw, (max-width: 1099px) 70vw, 560px';
const SWIPE_PX = 40;

/**
 * Product gallery: swipeable track (phones, dots + counter), thumbnails (column on desktop), hover zoom
 * (desktop, fine pointers) and arrow-key paging on the focused stage. No images: one tinted placeholder.
 */
export function Gallery({
  images,
  title,
  seed,
  lang,
  index,
  onIndex,
  badges,
}: {
  images: ProductImage[];
  title: string;
  seed: string;
  lang: Lang;
  index: number;
  onIndex: (i: number) => void;
  badges?: ReactNode;
}) {
  const d = dict(lang).browse;
  const n = images.length;
  const cur = Math.min(index, Math.max(0, n - 1));
  const start = useRef<{ x: number; y: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const go = (i: number) => onIndex(Math.max(0, Math.min(n - 1, i)));

  function zoomAt(e: React.MouseEvent) {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <div className={`${s.gal} ${n < 2 ? s.galSolo : ''}`}>
      <div
        ref={stage}
        className={s.main}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys page through the images
        tabIndex={n > 1 ? 0 : undefined}
        role="group"
        aria-roledescription="carousel"
        aria-label={d.gallery}
        style={{ '--zx': '50%', '--zy': '50%' } as CSSProperties}
        onMouseMove={zoomAt}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0];
          const from = start.current;
          start.current = null;
          if (!t || !from || n < 2) return;
          const dx = t.clientX - from.x;
          if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(t.clientY - from.y)) {
            go(cur + (dx < 0 ? 1 : -1));
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(cur + 1);
          else if (e.key === 'ArrowLeft') go(cur - 1);
        }}
      >
        <div className={s.track} style={{ transform: `translateX(-${cur * 100}%)` }}>
          {n === 0 ? (
            <div className={`${s.slide} ${s.slideOn}`}>
              <Img image={null} sizes={SIZES} tint={tintFor(seed)} />
            </div>
          ) : (
            images.map((im, i) => (
              <div
                key={im.url640}
                className={`${s.slide} ${i === cur ? s.slideOn : ''}`}
                aria-hidden={i === cur ? undefined : true}
              >
                <Img
                  image={im}
                  alt={im.alt || title}
                  sizes={SIZES}
                  priority={i === 0}
                  tint={tintFor(seed)}
                />
              </div>
            ))
          )}
        </div>
        {badges ? <div className={s.badges}>{badges}</div> : null}
        {n > 1 ? (
          <>
            <span className={`${s.count} bdc-num`} aria-hidden="true">
              {localizeDigits(cur + 1, lang)} / {localizeDigits(n, lang)}
            </span>
            <span className={s.srOnly} aria-live="polite">
              {fmt(d.imageN, { n: localizeDigits(cur + 1, lang), m: localizeDigits(n, lang) })}
            </span>
            <div className={s.dots}>
              {images.map((im, i) => (
                <button
                  key={im.url640}
                  type="button"
                  className={`${s.dot} ${i === cur ? s.dotOn : ''}`}
                  aria-label={fmt(d.showImage, { n: localizeDigits(i + 1, lang) })}
                  aria-current={i === cur ? 'true' : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
      {n > 1 ? (
        <ul className={s.thumbs} aria-label={d.gallery}>
          {images.map((im, i) => (
            <li key={im.url320}>
              <button
                type="button"
                className={`${s.thumb} ${i === cur ? s.thumbOn : ''}`}
                aria-pressed={i === cur}
                aria-label={fmt(d.showImage, { n: localizeDigits(i + 1, lang) })}
                onClick={() => go(i)}
              >
                {/* biome-ignore lint/performance/noImgElement: imgproxy thumbnail */}
                <img src={im.url320} alt="" width={76} height={76} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
