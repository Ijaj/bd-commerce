'use client';
import { type MouseEvent, type TouchEvent, useRef, useState } from 'react';
import { Img } from '~/components/Img';
import { Badge, cx, Icon } from '~/components/ui';
import { fmt, type Lang } from '~/i18n';
import { localizeDigits } from '~/lib/format';
import s from './Gallery.module.css';
import type { ProductImage } from './types';

const SIZES = '(max-width: 640px) 100vw, (max-width: 1099px) 50vw, 600px';
const SWIPE_PX = 40;

export type GalleryBadge = {
  key: string;
  tone: 'sale' | 'flash' | 'pre' | 'up' | 'new';
  label: string;
};

/**
 * Product gallery: a sliding track (swipe on phones, hover zoom with a mouse), dot pager on phones and
 * a thumbnail strip. The parent owns the index so choosing a variant can jump to its image.
 */
export function Gallery({
  images,
  index,
  onIndex,
  title,
  badges,
  lang,
  labels,
}: {
  images: ProductImage[];
  index: number;
  onIndex: (i: number) => void;
  title: string;
  badges: GalleryBadge[];
  lang: Lang;
  labels: { gallery: string; imageN: string; showImage: string };
}) {
  const n = images.length;
  const i = Math.min(index, Math.max(0, n - 1));
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const go = (to: number) => onIndex(Math.max(0, Math.min(n - 1, to)));
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touch.current = t ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const a = touch.current;
    const t = e.changedTouches[0];
    touch.current = null;
    if (!a || !t) return;
    const dx = t.clientX - a.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(t.clientY - a.y)) {
      go(i + (dx < 0 ? 1 : -1));
    }
  };
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  return (
    <div className={s.gal}>
      <div
        className={cx(s.main, zoom && s.zooming)}
        style={
          zoom ? ({ '--zx': `${zoom.x}%`, '--zy': `${zoom.y}%` } as React.CSSProperties) : undefined
        }
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        role="group"
        aria-label={labels.gallery}
      >
        {n === 0 ? (
          <Img image={null} sizes={SIZES} />
        ) : (
          <div className={s.track} style={{ transform: `translateX(-${i * 100}%)` }}>
            {images.map((im, k) => (
              <div
                key={im.url640}
                className={cx(s.slide, k === i && s.active)}
                aria-hidden={k !== i}
              >
                <Img
                  image={im}
                  alt={k === i ? im.alt || title : ''}
                  sizes={SIZES}
                  priority={k === 0}
                  className={s.img}
                />
              </div>
            ))}
          </div>
        )}
        {badges.length > 0 ? (
          <span className={s.badges}>
            {badges.map((b) => (
              <Badge
                key={b.key}
                tone={b.tone}
                icon={b.tone === 'flash' ? <Icon name="bolt" size={12} /> : undefined}
              >
                {b.label}
              </Badge>
            ))}
          </span>
        ) : null}
        {n > 1 ? (
          <>
            <p className={s.count} aria-live="polite">
              {fmt(labels.imageN, { n: localizeDigits(i + 1, lang), m: localizeDigits(n, lang) })}
            </p>
            <div className={s.dots}>
              {images.map((im, k) => (
                <button
                  key={im.url320}
                  type="button"
                  className={cx(s.dot, k === i && s.dotOn)}
                  aria-label={fmt(labels.showImage, { n: localizeDigits(k + 1, lang) })}
                  aria-current={k === i}
                  onClick={() => go(k)}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
      {n > 1 ? (
        <ul className={s.thumbs} aria-label={labels.gallery}>
          {images.map((im, k) => (
            <li key={im.url320}>
              <button
                type="button"
                className={cx(s.thumb, k === i && s.thumbOn)}
                aria-pressed={k === i}
                aria-label={fmt(labels.showImage, { n: localizeDigits(k + 1, lang) })}
                onClick={() => go(k)}
              >
                {/* biome-ignore lint/performance/noImgElement: imgproxy thumbnail */}
                <img src={im.url320} alt="" width={64} height={64} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
