import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Listing } from '~/features/browse/Listing';
import { parseListingQuery, withoutRating } from '~/features/browse/query';
import type { Listing as ListingData } from '~/features/browse/types';
import { withToc } from '~/features/pages/toc';
import { listingV2Bn } from '~/features/v2strings/listing.bn';
import { listingV2En } from '~/features/v2strings/listing.en';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('~/features/account/WishlistHeart', () => ({ WishlistHeart: () => null }));

const card = (n: number) => ({
  id: `id${n}`,
  slug: `p${n}`,
  titleEn: `Phone ${n}`,
  titleBn: null,
  image: null,
  priceP: 100000,
  compareAtP: null,
  discountPct: null,
  flashEndsAt: null,
  ratingAvg: 4.5,
  ratingCount: 9,
  soldCount: 0,
  badges: { isNew: false, isPreorder: false, isUpcoming: false, outOfStock: false },
});

const data = (items = [card(1), card(2)]): ListingData =>
  ({
    items,
    total: items.length,
    page: 1,
    limit: 24,
    facets: {
      brands: [
        { slug: 'samsung', nameEn: 'Samsung', nameBn: null, count: 2 },
        { slug: 'walton', nameEn: 'Walton', nameBn: null, count: 1 },
      ],
      attributes: [],
      price: { min: 10000, max: 500000 },
      availability: { in_stock: 2, preorder: 0, upcoming: 0 },
    },
    category: null,
  }) as unknown as ListingData;

describe('Listing (v2)', () => {
  it('shows no rating filter, rating sort or stars', () => {
    const q = withoutRating(parseListingQuery({ rating: '4', sort: 'rating' }));
    expect(q.rating).toBeNull();
    expect(q.sort).toBeNull();
    render(<Listing lang="en" path="/c/x" q={q} data={data()} scopeName="Phones" />);
    expect(screen.queryByText(/rating/i)).toBeNull();
    expect(screen.queryByRole('option', { name: /top rated/i })).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Sort by' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Samsung/)).toBeInTheDocument();
    expect(screen.getByText('2 results in Phones')).toBeInTheDocument();
  });

  it('lists active filters as removable chips with clear-all', () => {
    const q = parseListingQuery({ brand: 'samsung', availability: 'in_stock' });
    render(<Listing lang="en" path="/c/x" q={q} data={data()} />);
    const chips = screen.getByRole('list', { name: 'Active filters' });
    expect(chips.querySelectorAll('a').length).toBe(3);
    expect(screen.getAllByRole('link', { name: 'Clear all' })[0]).toHaveAttribute('href', '/c/x');
  });

  it('toggles between grid and list view', () => {
    render(<Listing lang="en" path="/c/x" q={parseListingQuery({})} data={data()} />);
    const list = screen.getByRole('button', { name: listingV2En.listView });
    expect(list).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(list);
    expect(list).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: listingV2En.gridView })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('shows an empty state with category suggestions', () => {
    render(
      <Listing
        lang="en"
        path="/search"
        q={parseListingQuery({ q: 'zzz' })}
        data={data([])}
        hiddenQ
        suggestions={[{ label: 'Phones', to: '/c/phones' }]}
      />,
    );
    expect(screen.getByText('No results found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Phones' })).toHaveAttribute('href', '/c/phones');
  });

  it('renders Bangla strings and digits', () => {
    render(
      <Listing lang="bn" path="/c/x" q={parseListingQuery({})} data={data()} scopeName="ফোন" />,
    );
    expect(screen.getByText('ফোন-এ ২টি ফলাফল')).toBeInTheDocument();
  });
});

describe('CMS toc', () => {
  it('adds ids to h2 and returns the outline', () => {
    const r = withToc('<p>a</p><h2>One</h2><h2 id="x">Two <b>t</b></h2>');
    expect(r.toc).toEqual([
      { id: 's0', text: 'One' },
      { id: 's1', text: 'Two t' },
    ]);
    expect(r.html).toContain('<h2 id="s0">One</h2>');
    expect(r.html).toContain('id="s1"');
  });
});

describe('listing strings', () => {
  it('has the same keys in EN and BN', () => {
    expect(Object.keys(listingV2Bn).sort()).toEqual(Object.keys(listingV2En).sort());
  });
});
