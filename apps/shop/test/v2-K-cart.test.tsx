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

import { CartDrawer } from '~/features/cart/CartDrawer';
import { notifyCartAdded, openCartDrawer } from '~/features/cart/events';
import { resetCart, setCart } from '~/features/cart/store';
import type { Cart, CartLine } from '~/features/cart/types';
import { SuccessView } from '~/features/checkout/SuccessView';

const ok = (data: unknown) => ({ data, response: { ok: true, status: 200 } });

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

function desktop(on: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: on && q.includes('min-width: 768px'),
    media: q,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    onchange: null,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  for (const f of Object.values(h)) f.mockReset();
  resetCart();
  desktop(true);
});

describe('CartDrawer', () => {
  it('renders nothing until it is opened', () => {
    render(<CartDrawer lang="en" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens on openCartDrawer(), shows lines and links, and closes on Esc', async () => {
    setCart(cartOf([line()]));
    render(<CartDrawer lang="en" />);
    act(() => openCartDrawer());
    const dialog = await screen.findByRole('dialog', { name: 'Cart' });
    expect(dialog).toHaveTextContent('Blue Shirt');
    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
    expect(screen.getByRole('link', { name: /^Checkout/ })).toHaveAttribute('href', '/checkout');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 1000 });
  });

  it('opens after a desktop add and removes a line through the API', async () => {
    setCart(cartOf([line()]));
    h.DELETE.mockResolvedValue(ok(cartOf([])));
    render(<CartDrawer lang="en" />);
    act(() => notifyCartAdded({ qty: 1, title: 'Blue Shirt' }));
    await screen.findByRole('dialog');
    fireEvent.click(screen.getByRole('button', { name: 'Remove: Blue Shirt' }));
    await waitFor(() =>
      expect(h.DELETE).toHaveBeenCalledWith('/v1/cart/items/{variantId}', {
        params: { path: { variantId: 'v1' } },
      }),
    );
    expect(await screen.findByText('Your cart is empty')).toBeInTheDocument();
  });

  it('shows a toast instead of the drawer on phones', async () => {
    desktop(false);
    const seen: CustomEvent[] = [];
    const on = (e: Event) => seen.push(e as CustomEvent);
    window.addEventListener('bdc:toast', on);
    render(<CartDrawer lang="en" />);
    act(() => notifyCartAdded({ qty: 1, title: 'Blue Shirt' }));
    window.removeEventListener('bdc:toast', on);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(seen[0]?.detail).toMatchObject({
      message: 'Blue Shirt added to cart',
      action: { label: 'View cart', href: '/cart' },
    });
  });

  it('is Bangla with Bangla digits under /bn', async () => {
    setCart(cartOf([line()]));
    render(<CartDrawer lang="bn" />);
    act(() => openCartDrawer());
    const dialog = await screen.findByRole('dialog', { name: 'কার্ট' });
    expect(dialog).toHaveTextContent('কার্ট · ২');
    expect(screen.getByRole('link', { name: 'কার্ট দেখুন' })).toHaveAttribute('href', '/bn/cart');
  });
});

describe('SuccessView (v2)', () => {
  it('shows the order number once and the pay-on-delivery timeline', () => {
    render(
      <SuccessView
        lang="en"
        orderNo="2610-00007"
        loggedIn={false}
        server={{
          orderNo: '2610-00007',
          grandTotalP: 306000,
          codDueP: 306000,
          etaMinDays: 1,
          etaMaxDays: 2,
          zoneName: 'Inside Dhaka',
          discounts: [],
        }}
      />,
    );
    expect(screen.getAllByText('2610-00007')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Thank you for your order');
    expect(screen.getByText('Confirmation call')).toBeInTheDocument();
    expect(screen.getByText('৳3,060 in cash to the rider')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy order number' })).toBeInTheDocument();
  });
});
