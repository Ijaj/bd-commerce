import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ GET: vi.fn(), POST: vi.fn(), PUT: vi.fn(), DELETE: vi.fn() }));

vi.mock('~/lib/api-browser', () => ({
  browserApi: { GET: h.GET, POST: h.POST, PUT: h.PUT, DELETE: h.DELETE },
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { resetSession, setSessionMe } from '~/features/account/session';
import { resetWishlist } from '~/features/account/wishlist-store';
import { CartView } from '~/features/cart/CartView';
import { resetCart } from '~/features/cart/store';
import type { Cart, CartLine } from '~/features/cart/types';
import { recallPlaced, rememberPlaced } from '~/features/checkout/errors';
import { SuccessView } from '~/features/checkout/SuccessView';
import type { ProductCard } from '~/lib/types';

const ok = (data: unknown) => ({ data, response: { ok: true, status: 200 } });
const fail = () => ({ error: {}, response: { ok: false, status: 500 } });

function line(over: Partial<CartLine> = {}): CartLine {
  return {
    variantId: 'v1',
    productId: 'p1',
    slug: 'shirt',
    titleEn: 'Blue Shirt',
    titleBn: 'নীল শার্ট',
    optionsTextEn: 'Size M',
    optionsTextBn: 'সাইজ M',
    image: null,
    qty: 2,
    unitPriceP: 150000,
    compareAtP: null,
    priceAtAddP: 150000,
    priceChanged: false,
    available: 5,
    maxQty: 5,
    problem: null,
    flashEndsAt: null,
    discountP: 0,
    ...over,
  };
}
const cartOf = (items: CartLine[]): Cart => ({
  items,
  count: items.reduce((n, l) => n + l.qty, 0),
  subtotalP: items.reduce((n, l) => n + l.qty * l.unitPriceP, 0),
  discountP: 0,
  appliedCoupons: [],
  codes: [],
  rejectedCodes: [],
  affiliate: null,
});

function card(id: string, slug: string): ProductCard {
  return {
    id,
    slug,
    titleEn: `Product ${slug}`,
    titleBn: null,
    image: null,
    priceP: 10000,
    compareAtP: null,
    discountPct: null,
    ratingAvg: 0,
    ratingCount: 0,
    soldCount: 0,
    badges: { isNew: false, isPreorder: false, isUpcoming: false, outOfStock: false },
  };
}

beforeEach(() => {
  for (const f of Object.values(h)) f.mockReset();
  h.GET.mockImplementation(async (path: string) =>
    ok(path === '/v1/customer/wishlist/ids' ? { productIds: [] } : { items: [] }),
  );
  resetCart();
  resetSession();
  resetWishlist();
  sessionStorage.clear();
});

describe('Save for later', () => {
  it('adds to the wishlist, then removes the line from the cart', async () => {
    setSessionMe({ id: 'c1' } as never);
    h.PUT.mockResolvedValue(ok({}));
    h.DELETE.mockResolvedValue(ok(cartOf([])));
    render(<CartView lang="en" initial={cartOf([line()])} />);
    fireEvent.click(await screen.findByRole('button', { name: /Save for later/ }));
    await waitFor(() =>
      expect(h.DELETE).toHaveBeenCalledWith('/v1/cart/items/{variantId}', {
        params: { path: { variantId: 'v1' } },
      }),
    );
    expect(h.PUT).toHaveBeenCalledWith('/v1/customer/wishlist/{productId}', {
      params: { path: { productId: 'p1' } },
    });
  });

  it('keeps the line when the wishlist write fails', async () => {
    setSessionMe({ id: 'c1' } as never);
    h.PUT.mockResolvedValue(fail());
    render(<CartView lang="en" initial={cartOf([line()])} />);
    fireEvent.click(await screen.findByRole('button', { name: /Save for later/ }));
    await waitFor(() => expect(h.PUT).toHaveBeenCalled());
    await act(async () => {});
    expect(h.DELETE).not.toHaveBeenCalled();
    expect(screen.getByText('Blue Shirt')).toBeInTheDocument();
  });

  it('sends guests to sign in and back to the cart', async () => {
    setSessionMe(null);
    render(<CartView lang="en" initial={cartOf([line()])} />);
    const link = await screen.findByRole('link', { name: /Sign in to save for later/ });
    expect(link).toHaveAttribute('href', '/login?next=%2Fcart');
    expect(h.PUT).not.toHaveBeenCalled();
  });
});

describe('Cart suggestions', () => {
  it('shows similar products except those already in the cart, max 8', () => {
    const similar = [
      card('p1', 'shirt'),
      ...Array.from({ length: 10 }, (_, i) => card(`s${i}`, `s${i}`)),
    ];
    render(<CartView lang="en" initial={cartOf([line()])} similar={similar} />);
    expect(screen.getByRole('heading', { name: 'You might also like' })).toBeInTheDocument();
    expect(screen.queryByText('Product shirt')).toBeNull();
    expect(screen.getAllByText(/^Product s\d$/)).toHaveLength(8);
  });

  it('is hidden when there is nothing to suggest', () => {
    render(<CartView lang="en" initial={cartOf([line()])} similar={[card('p1', 'shirt')]} />);
    expect(screen.queryByText('You might also like')).toBeNull();
  });
});

describe('Success page items', () => {
  const base = {
    orderNo: '2610-00009',
    grandTotalP: 306000,
    codDueP: 306000,
    etaMinDays: 1,
    etaMaxDays: 2,
    zoneName: 'Inside Dhaka',
  };

  it('lists the ordered items for a logged-in customer', () => {
    render(
      <SuccessView
        lang="en"
        orderNo={base.orderNo}
        loggedIn
        server={{
          ...base,
          items: [
            {
              title: 'Blue Shirt',
              options: 'Size M',
              qty: 2,
              lineTotalP: 300000,
              slug: 'shirt',
              image: null,
            },
          ],
        }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Your items' })).toBeInTheDocument();
    expect(screen.getByText('Blue Shirt')).toBeInTheDocument();
    expect(screen.getByText('Size M')).toBeInTheDocument();
    expect(screen.getByText('Qty 2')).toBeInTheDocument();
    expect(screen.getByText('৳3,000')).toBeInTheDocument();
  });

  it('shows a guest the snapshot kept at checkout, in Bangla under /bn', async () => {
    rememberPlaced({
      ...base,
      items: [
        {
          title: 'Blue Shirt',
          titleBn: 'নীল শার্ট',
          options: 'Size M',
          optionsBn: 'সাইজ M',
          qty: 1,
          lineTotalP: 150000,
          slug: 'shirt',
          image: null,
        },
      ],
    });
    expect(recallPlaced(base.orderNo)?.items).toHaveLength(1);
    render(<SuccessView lang="bn" orderNo={base.orderNo} loggedIn={false} server={null} />);
    expect(await screen.findByText('নীল শার্ট')).toBeInTheDocument();
    expect(screen.getByText('সাইজ M')).toBeInTheDocument();
  });

  it('hides the items section when there are none', () => {
    render(
      <SuccessView lang="en" orderNo={base.orderNo} loggedIn server={{ ...base, items: [] }} />,
    );
    expect(screen.queryByRole('heading', { name: 'Your items' })).toBeNull();
  });
});
