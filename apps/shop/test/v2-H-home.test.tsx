import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Brands } from '~/features/home/Brands';
import { CategoryRail } from '~/features/home/CategoryRail';
import { CtaRow } from '~/features/home/CtaRow';
import { FeaturedBento } from '~/features/home/FeaturedBento';
import { Hero } from '~/features/home/Hero';
import { glyphFor, PICKED_QUERY } from '~/features/home/logic';
import { PickedTabs } from '~/features/home/PickedTabs';
import type { HomeSlide } from '~/features/home/types';
import type { BrandCard, CategoryNode, ImageSet, ProductCard } from '~/lib/types';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
const session = vi.hoisted(() => ({ me: null as null | { id: string } }));
vi.mock('~/features/account/session', () => ({
  useSession: () => ({ me: session.me, status: 'ready' }),
  ensureSession: vi.fn(),
}));
vi.mock('~/features/account/wishlist-store', () => ({
  useWishlistIds: () => new Set<string>(),
  ensureWishlistIds: vi.fn(),
  isWishlisted: () => false,
  setWishlisted: vi.fn(),
}));

const img = (): ImageSet => ({
  alt: null,
  width: 1200,
  height: 450,
  url320: 'a.webp',
  url640: 'b.webp',
  url1200: 'c.webp',
});
const slide = (n: number): HomeSlide => ({
  id: `s${n}`,
  title: `Slide ${n}`,
  linkUrl: '/offers',
  desktop: img(),
  mobile: null,
});
const cat = (n: number, image: ImageSet | null = null): CategoryNode => ({
  id: `c${n}`,
  slug: n === 1 ? 'phones' : `cat-${n}`,
  nameEn: n === 1 ? 'Phones' : `Cat ${n}`,
  nameBn: n === 1 ? 'ফোন' : null,
  level: 1,
  chipColor: null,
  image,
  icon: null,
  children: [],
});
const product = (n: number): ProductCard => ({
  id: `p${n}`,
  slug: `p-${n}`,
  titleEn: `Product ${n}`,
  titleBn: null,
  image: null,
  priceP: 10000,
  compareAtP: null,
  discountPct: null,
  ratingAvg: 0,
  ratingCount: 0,
  soldCount: 0,
  badges: { isNew: false, isPreorder: false, isUpcoming: false, outOfStock: false },
});
const brand = (n: number, logo: ImageSet | null = null): BrandCard => ({
  id: `b${n}`,
  slug: `brand-${n}`,
  nameEn: `Brand ${n}`,
  nameBn: null,
  logo,
  productCount: 3,
});

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as never;
});
afterEach(() => {
  session.me = null;
  vi.unstubAllGlobals();
});

describe('Hero', () => {
  it('without slides shows the gradient fallback with offer and category links (EN and BN)', () => {
    const { unmount } = render(<Hero slides={[]} lang="en" />);
    expect(screen.getByRole('link', { name: 'See offers' })).toHaveAttribute('href', '/offers');
    expect(screen.getByRole('link', { name: 'Browse categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(screen.queryByRole('button')).toBeNull();
    unmount();
    render(<Hero slides={[]} lang="bn" />);
    expect(screen.getByRole('link', { name: 'অফার দেখুন' })).toHaveAttribute('href', '/bn/offers');
  });

  it('three slides: carousel plus slides 2 and 3 as side tiles', () => {
    const { container } = render(<Hero slides={[slide(1), slide(2), slide(3)]} lang="en" />);
    expect(screen.getByRole('region', { name: 'Promotions' })).toBeInTheDocument();
    // carousel slides + two tiles
    expect(container.querySelectorAll('a[href="/offers"]').length).toBe(5);
  });

  it('two slides: no side tiles', () => {
    const { container } = render(<Hero slides={[slide(1), slide(2)]} lang="en" />);
    expect(container.querySelectorAll('a[href="/offers"]').length).toBe(2);
  });
});

describe('CategoryRail and FeaturedBento', () => {
  it('rail links every category, language-aware, and is a named region', () => {
    render(<CategoryRail items={[cat(1), cat(2)]} lang="bn" />);
    const region = screen.getByRole('region', { name: 'ক্যাটাগরি অনুযায়ী কিনুন' });
    expect(region).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'ফোন' })).toHaveAttribute('href', '/bn/c/phones');
  });

  it('rail renders nothing without categories; bento needs 3', () => {
    const a = render(<CategoryRail items={[]} lang="en" />);
    expect(a.container).toBeEmptyDOMElement();
    const b = render(<FeaturedBento items={[cat(1), cat(2)]} lang="en" />);
    expect(b.container).toBeEmptyDOMElement();
    const c = render(<FeaturedBento items={[cat(1), cat(2), cat(3, img())]} lang="en" />);
    expect(c.container.querySelectorAll('a')).toHaveLength(4); // 3 tiles + "See all"
    expect(c.container.querySelectorAll('img')).toHaveLength(1);
  });

  it('guesses a glyph from the category name', () => {
    expect(glyphFor('mobiles', 'Mobile phones')).toBe('smartphone');
    expect(glyphFor('x', 'Baby & Kids')).toBe('baby');
    expect(glyphFor('zzz', 'Misc')).toBe('grid');
  });
});

describe('Brands', () => {
  it('hides with no brands, links to the brand search, text tile without a logo', () => {
    const a = render(<Brands brands={[]} lang="en" />);
    expect(a.container).toBeEmptyDOMElement();
    const { container } = render(<Brands brands={[brand(1), brand(2, img())]} lang="en" />);
    expect(screen.getByRole('link', { name: 'Brand 1' })).toHaveAttribute(
      'href',
      '/search?brand=brand-1',
    );
    expect(container.querySelector('img')).toHaveAttribute('alt', 'Brand 2');
  });

  it('repeats a short list for the marquee but only the first copy is focusable', () => {
    render(<Brands brands={[1, 2, 3, 4, 5].map((n) => brand(n))} lang="en" />);
    const links = screen.getAllByRole('link', { hidden: true });
    expect(links.length).toBeGreaterThan(5);
    expect(screen.getAllByRole('link')).toHaveLength(5);
  });
});

describe('PickedTabs', () => {
  it('shows the server tab, then loads another tab once and keeps it', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items: [product(9)] }),
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<PickedTabs lang="en" initial={[product(1), product(2)]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    fireEvent.click(screen.getByRole('tab', { name: 'Popular' }));
    await waitFor(() => expect(screen.getByText('Product 9')).toBeInTheDocument());
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      `/v1/public/products?${new URLSearchParams(PICKED_QUERY.popular)}`,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'New arrivals' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Popular' }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('under tab asks for maxPrice in paisa; failure shows a retry', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    render(<PickedTabs lang="en" initial={[product(1)]} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Under ৳1,000' }));
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(PICKED_QUERY.under.maxPrice).toBe('100000');
  });
});

describe('CtaRow', () => {
  const contact = { hotline: '09600', email: 'a@b.c', whatsapp: '8801700000000' };
  it('WhatsApp card only with a number; account card hides when logged in', () => {
    const a = render(<CtaRow lang="en" contact={{ hotline: '1', email: 'a@b.c' }} />);
    expect(screen.queryByRole('link', { name: /Chat with us/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'Create account' })).toHaveAttribute('href', '/signup');
    a.unmount();
    session.me = { id: 'u1' };
    render(<CtaRow lang="en" contact={contact} />);
    expect(screen.getByRole('link', { name: /Chat with us/ })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/8801700000000'),
    );
    expect(screen.queryByRole('link', { name: 'Create account' })).toBeNull();
  });
});
