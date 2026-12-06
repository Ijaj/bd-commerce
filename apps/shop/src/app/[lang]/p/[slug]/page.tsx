import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '~/components/Breadcrumb';
import { Icon } from '~/components/Icon';
import { ProductCard } from '~/components/ProductCard';
import { HScroll } from '~/components/v2/HScroll';
import { SectionHead } from '~/components/v2/SectionHead';
import { TrustItems } from '~/components/v2/TrustItems';
import { WishlistHeart } from '~/features/account/WishlistHeart';
import { fetchProduct, fetchSimilar } from '~/features/browse/api';
import { JsonLd } from '~/features/browse/JsonLd';
import { youtubeId } from '~/features/browse/logic';
import { ProductView } from '~/features/browse/ProductView';
import { RecentlyViewed } from '~/features/browse/RecentlyViewed';
import { ShareRow } from '~/features/browse/ShareRow';
import { breadcrumbLd, plainText } from '~/features/browse/seo';
import type { ProductDetail } from '~/features/browse/types';
import { YouTubeLite } from '~/features/browse/YouTubeLite';
import { Delivery } from '~/features/product/Delivery';
import { Details } from '~/features/product/Details';
import s from '~/features/product/product.module.css';
import { CouponsSection } from '~/features/promotions/CouponsSection';
import { dict, type Lang, pick } from '~/i18n';
import { absoluteUrl, alternatesFor, href } from '~/i18n/routing';
import { getSite } from '~/lib/api';
import { formatCompact } from '~/lib/format';
import { type LangProps, routeParams } from '~/lib/lang';

export const revalidate = 60;

// No paths at build time: pages are rendered on first request, then cached and revalidated (ISR).
export function generateStaticParams() {
  return [];
}

type Props = LangProps<{ slug: string }>;

function descriptionOf(p: ProductDetail, lang: Lang) {
  return pick(lang, p.descriptionHtmlEn ?? '', p.descriptionHtmlBn);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await routeParams(params);
  const p = await fetchProduct(decodeURIComponent(slug));
  if (!p) return { title: dict(lang).states.notFoundTitle, robots: { index: false } };
  const title = pick(lang, p.titleEn, p.titleBn);
  const description =
    p.seoDescription ??
    plainText(pick(lang, p.shortDescriptionEn ?? '', p.shortDescriptionBn)) ??
    plainText(descriptionOf(p, lang));
  const img = p.images[0];
  return {
    title: p.seoTitle ?? title,
    description,
    alternates: alternatesFor(lang, `/p/${p.slug}`),
    openGraph: {
      type: 'website',
      title: p.seoTitle ?? title,
      description,
      ...(img ? { images: [{ url: img.url1200, width: img.width, height: img.height }] } : {}),
    },
    twitter: { card: img ? 'summary_large_image' : 'summary' },
  };
}

const taka = (paisa: number) => (paisa / 100).toFixed(2);

function productLd(p: ProductDetail, lang: Lang, description: string | undefined) {
  const active = p.variants.filter((v) => v.isActive);
  const prices = active.map((v) => v.priceP);
  const inStock = active.some((v) => v.available > 0);
  const availability =
    p.isUpcoming || p.isPreorder
      ? 'https://schema.org/PreOrder'
      : inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock';
  const url = absoluteUrl(href(lang, `/p/${p.slug}`));
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const offers =
    prices.length === 0
      ? undefined
      : lo === hi || active.length === 1
        ? {
            '@type': 'Offer',
            url,
            priceCurrency: 'BDT',
            price: taka(lo),
            availability,
            itemCondition: 'https://schema.org/NewCondition',
          }
        : {
            '@type': 'AggregateOffer',
            url,
            priceCurrency: 'BDT',
            lowPrice: taka(lo),
            highPrice: taka(hi),
            offerCount: active.length,
            availability,
          };
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pick(lang, p.titleEn, p.titleBn),
    ...(description ? { description } : {}),
    ...(p.images.length ? { image: p.images.map((i) => i.url1200) } : {}),
    sku: active[0]?.sku,
    url,
    ...(p.brand
      ? { brand: { '@type': 'Brand', name: pick(lang, p.brand.nameEn, p.brand.nameBn) } }
      : {}),
    ...(offers ? { offers } : {}),
  };
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await routeParams(params);
  const p = await fetchProduct(decodeURIComponent(slug));
  if (!p) notFound();
  const [similar, site] = await Promise.all([fetchSimilar(p.slug), getSite()]);
  const d = dict(lang);
  const b = d.browse;
  const v2 = d.v2.product;
  const title = pick(lang, p.titleEn, p.titleBn);
  const html = descriptionOf(p, lang);
  const short = pick(lang, p.shortDescriptionEn ?? '', p.shortDescriptionBn);
  const video = youtubeId(p.youtubeUrl);
  const warranty = pick(lang, p.warrantyEn ?? '', p.warrantyBn);
  const url = absoluteUrl(href(lang, `/p/${p.slug}`));
  const date = p.preorderExpectedDate
    ? new Date(p.preorderExpectedDate).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : null;

  const header = (
    <div>
      <div className={s.brandRow}>
        {p.brand ? (
          <Link
            className={s.brand}
            href={`${href(lang, '/search')}?brand=${encodeURIComponent(p.brand.slug)}`}
          >
            <Icon name="verified" size={16} />
            <span className="bdc-sr">{b.brandLabel}: </span>
            {pick(lang, p.brand.nameEn, p.brand.nameBn)}
          </Link>
        ) : (
          <span />
        )}
        <WishlistHeart productId={p.id} lang={lang} size="lg" />
      </div>
      <h1 className={s.title}>{title}</h1>
      {p.soldCount > 0 ? (
        <div className={s.meta}>
          <span>
            {formatCompact(p.soldCount, lang)} {d.common.sold}
          </span>
        </div>
      ) : null}
      {short ? <p className={s.short}>{short}</p> : null}
      {p.tags.length > 0 ? (
        <div className={s.tags} role="group" aria-label={v2.tagsLabel}>
          {p.tags.map((t) => (
            <Link
              key={t}
              className={s.tag}
              href={`${href(lang, '/search')}?q=${encodeURIComponent(t)}`}
            >
              {t}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );

  const below = (
    <>
      <Details product={p} lang={lang} />

      {video ? (
        <section aria-labelledby="vid-h">
          <SectionHead title={b.video} id="vid-h" />
          <YouTubeLite id={video} title={title} playLabel={b.playVideo} />
        </section>
      ) : null}

      {similar.length > 0 ? (
        <section className={s.similar}>
          <SectionHead title={b.similar} id="similar-h" />
          <HScroll ariaLabel={b.similar} lang={lang}>
            {similar.map((c) => (
              <ProductCard
                key={c.id}
                product={c}
                lang={lang}
                heart={<WishlistHeart productId={c.id} lang={lang} />}
              />
            ))}
          </HScroll>
        </section>
      ) : null}
      <RecentlyViewed productId={p.id} lang={lang} />
    </>
  );

  return (
    <>
      <JsonLd data={productLd(p, lang, plainText(short || html))} />
      <JsonLd
        data={breadcrumbLd(lang, d.common.home, p.breadcrumb, {
          name: title,
          path: `/p/${p.slug}`,
        })}
      />
      <ProductView
        product={p}
        lang={lang}
        preorderDate={date}
        crumbs={
          <Breadcrumb
            lang={lang}
            items={[
              { label: d.common.home, href: href(lang, '/') },
              ...p.breadcrumb.map((c) => ({
                label: pick(lang, c.nameEn, c.nameBn),
                href: href(lang, `/c/${c.slug}`),
              })),
              { label: title },
            ]}
          />
        }
        header={header}
        delivery={<Delivery lang={lang} site={site} />}
        coupons={
          <CouponsSection
            lang={lang}
            slug={p.slug}
            nextPath={`/p/${p.slug}`}
            heading={d.promos.product.title}
            compact
          />
        }
        assurance={
          <div className={s.assure}>
            <TrustItems lang={lang} site={site} layout="row" />
            {warranty ? (
              <ul className="bdc-assure">
                <li className="bdc-assure__item">
                  <Icon name="shield" size={20} />
                  <span>
                    <b>{v2.warrantyTile}</b>
                    {warranty}
                  </span>
                </li>
              </ul>
            ) : null}
          </div>
        }
        share={
          <ShareRow
            url={url}
            title={title}
            labels={{
              heading: b.shareLabel,
              native: b.shareNative,
              copy: b.shareCopy,
              copied: b.shareCopied,
              whatsapp: b.shareWhatsapp,
              facebook: b.shareFacebook,
            }}
          />
        }
        below={below}
      />
    </>
  );
}
