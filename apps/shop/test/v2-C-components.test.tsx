import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Img, tintFor } from '~/components/Img';
import { Price } from '~/components/Price';
import { ProductCard } from '~/components/ProductCard';
import { ProductGrid } from '~/components/ProductGrid';
import { EmptyState, ErrorState } from '~/components/States';
import { Countdown, splitRemaining } from '~/components/v2/Countdown';
import { HScroll } from '~/components/v2/HScroll';
import { Reveal } from '~/components/v2/Reveal';
import { SectionHead } from '~/components/v2/SectionHead';
import { CardSkeleton, GridSkeleton, Skeleton } from '~/components/v2/Skeleton';
import { StockBar } from '~/components/v2/StockBar';
import { Tabs } from '~/components/v2/Tabs';
import { Toaster } from '~/components/v2/Toaster';
import { TrustItems } from '~/components/v2/TrustItems';
import { toast } from '~/components/v2/toast';
import type { ProductCard as Card } from '~/lib/types';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const card: Card = {
  id: 'p1',
  slug: 'blue-panjabi',
  titleEn: 'Blue Panjabi',
  titleBn: 'নীল পাঞ্জাবি',
  image: null,
  priceP: 125000,
  compareAtP: 150000,
  discountPct: 17,
  ratingAvg: 4.5,
  ratingCount: 12,
  soldCount: 1200,
  badges: { isNew: false, isPreorder: false, isUpcoming: false, outOfStock: false },
};
const badges = (o: Partial<Card['badges']>) => ({ ...card.badges, ...o });

describe('ProductCard v2', () => {
  it('shows the discount badge and sold count, no stars, placeholder without image', () => {
    const { container } = render(<ProductCard product={card} lang="en" />);
    expect(screen.getByText('-17%')).toBeInTheDocument();
    expect(screen.getByText('1.2k sold')).toBeInTheDocument();
    expect(container.textContent).not.toContain('★');
    expect(container.querySelector('[data-ph-root]')).not.toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });
  it.each([
    ['isPreorder', 'Pre-order'],
    ['isUpcoming', 'Up-coming'],
    ['isNew', 'New'],
  ] as const)('badge %s', (key, label) => {
    render(<ProductCard product={{ ...card, badges: badges({ [key]: true }) }} lang="en" />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
  it('up-coming hides sold count and discount', () => {
    render(<ProductCard product={{ ...card, badges: badges({ isUpcoming: true }) }} lang="en" />);
    expect(screen.queryByText('-17%')).not.toBeInTheDocument();
    expect(screen.queryByText(/sold/)).not.toBeInTheDocument();
  });
  it('out of stock: label, no badges', () => {
    render(
      <ProductCard
        product={{ ...card, badges: badges({ outOfStock: true, isNew: true }) }}
        lang="en"
      />,
    );
    expect(screen.getAllByText('Out of stock').length).toBeGreaterThan(0);
    expect(screen.queryByText('New')).not.toBeInTheDocument();
    expect(screen.queryByText('-17%')).not.toBeInTheDocument();
  });
  it('flash prop shows Flash badge and the claimed bar', () => {
    render(<ProductCard product={card} lang="en" flash={{ remaining: 4, qtyLimit: 40 }} />);
    expect(screen.getByText('Flash')).toBeInTheDocument();
    expect(screen.getByText('90% claimed')).toBeInTheDocument();
  });
  it('renders the heart slot', () => {
    render(<ProductCard product={card} lang="en" heart={<button type="button">heart</button>} />);
    expect(screen.getByRole('button', { name: 'heart' })).toBeInTheDocument();
  });
  it('list variant keeps title link; compact variant is smaller (no sold, no badges)', () => {
    const { rerender } = render(<ProductCard product={card} lang="en" variant="list" />);
    expect(screen.getByRole('link', { name: 'Blue Panjabi' })).toHaveAttribute(
      'href',
      '/p/blue-panjabi',
    );
    rerender(<ProductCard product={card} lang="bn" variant="compact" />);
    expect(screen.getByRole('link', { name: 'নীল পাঞ্জাবি' })).toHaveAttribute(
      'href',
      '/bn/p/blue-panjabi',
    );
    expect(screen.queryByText(/বিক্রি/)).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});

describe('ProductGrid v2', () => {
  it('renders one article per product and list variant', () => {
    const { container, rerender } = render(
      <ProductGrid products={[card, { ...card, id: 'p2', slug: 'x' }]} lang="en" />,
    );
    expect(screen.getAllByRole('article')).toHaveLength(2);
    rerender(
      <ProductGrid products={[card]} lang="en" variant="list" renderHeart={() => <i>h</i>} />,
    );
    expect(container.querySelector('i')).not.toBeNull();
  });
});

describe('Price v2', () => {
  it('shows old price, discount and the saving', () => {
    render(
      <Price lang="en" priceP={280000} compareAtP={320000} discountPct={13} size="lg" showSave />,
    );
    expect(screen.getByText('৳2,800')).toHaveClass('is-sale');
    expect(screen.getByText('-13%')).toBeInTheDocument();
    expect(screen.getByText('You save ৳400')).toBeInTheDocument();
  });
  it('BN digits and no save line when not on sale', () => {
    render(<Price lang="bn" priceP={50000} compareAtP={null} discountPct={null} showSave />);
    expect(screen.getByText('৳৫০০')).not.toHaveClass('is-sale');
    expect(screen.queryByText(/বাঁচাচ্ছেন/)).not.toBeInTheDocument();
  });
});

describe('Img placeholder', () => {
  it('is a tinted glyph at the requested ratio and the tint is stable', () => {
    const { container } = render(<Img image={null} sizes="1px" placeholderRatio={2} tint="rose" />);
    const el = container.querySelector('[data-ph-root]') as HTMLElement;
    expect(el.className).toContain('bdc-tint-rose');
    expect(el.style.aspectRatio).toBe('2 / 1');
    expect(el.querySelectorAll('svg')).toHaveLength(2);
    expect(tintFor('abc')).toBe(tintFor('abc'));
  });
});

describe('Countdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('splits remaining time', () => {
    expect(splitRemaining(2 * 86400000 + 3 * 3600000 + 4 * 60000 + 5000)).toEqual({
      d: 2,
      h: 3,
      m: 4,
      s: 5,
    });
  });
  it('ticks, shows days, uses BN digits, calls onEnd once', () => {
    const onEnd = vi.fn();
    const end = new Date(Date.now() + 90000 + 86400000).toISOString();
    const { rerender } = render(<Countdown endsAt={end} lang="en" size="lg" onEnd={onEnd} />);
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Ends in');
    expect(screen.getByText('days')).toBeInTheDocument();
    rerender(<Countdown endsAt={end} lang="bn" size="sm" onEnd={onEnd} />);
    expect(screen.getByRole('timer').textContent).toContain('১দিন');
    const soon = new Date(Date.now() + 2000).toISOString();
    rerender(<Countdown endsAt={soon} lang="en" onEnd={onEnd} />);
    expect(onEnd).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Offer ended')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
  it('live dot', () => {
    const { container } = render(
      <Countdown endsAt={new Date(Date.now() + 5000).toISOString()} lang="en" live />,
    );
    expect(container.querySelector('.bdc-live__dot')).not.toBeNull();
  });
});

describe('StockBar', () => {
  it('shows percent claimed and low stock; hides without total', () => {
    const { container, rerender } = render(<StockBar remaining={4} total={40} lang="en" />);
    expect(screen.getByText('90% claimed')).toBeInTheDocument();
    expect(screen.getByText('Only 4 left')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '90');
    rerender(<StockBar remaining={4} total={40} lang="en" size="sm" />);
    expect(screen.queryByText('Only 4 left')).not.toBeInTheDocument();
    rerender(<StockBar remaining={0} total={0} lang="en" />);
    expect(container.firstChild).toBeNull();
    rerender(<StockBar remaining={30} total={40} lang="bn" />);
    expect(screen.getByText('২৫% বিক্রি হয়েছে')).toBeInTheDocument();
  });
  it('prefers the server claimed percent', () => {
    render(<StockBar claimedPct={37} lang="en" size="sm" />);
    expect(screen.getByText('37% claimed')).toBeInTheDocument();
  });
});

describe('Skeleton', () => {
  it('renders sized blocks and card/grids', () => {
    const { container } = render(
      <>
        <Skeleton w={40} h={8} r={4} />
        <CardSkeleton />
        <CardSkeleton variant="compact" />
        <GridSkeleton count={3} />
      </>,
    );
    expect((container.firstChild as HTMLElement).style.width).toBe('40px');
    expect(container.querySelectorAll('[data-variant="grid"]').length).toBe(4);
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
  });
  it('GridSkeleton defaults to 8', () => {
    const { container } = render(<GridSkeleton />);
    expect(container.querySelectorAll('[data-variant]').length).toBe(8);
  });
});

describe('Tabs', () => {
  const tabs = [
    { id: 'a', label: 'New' },
    { id: 'b', label: 'Popular' },
    { id: 'c', label: 'Cheap' },
  ];
  it('selects on click and with arrow keys; roving tabindex', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} value="a" onChange={onChange} ariaLabel="Picks" />);
    expect(screen.getByRole('tablist', { name: 'Picks' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'New' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Popular' })).toHaveAttribute('tabindex', '-1');
    fireEvent.click(screen.getByRole('tab', { name: 'Popular' }));
    expect(onChange).toHaveBeenLastCalledWith('b');
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('c');
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('c');
  });
});

describe('Toaster', () => {
  it('shows toasts (max 3), action link, and auto-dismisses', () => {
    vi.useFakeTimers();
    render(<Toaster lang="en" />);
    act(() => {
      toast({ message: 'one' });
      toast({ message: 'two', tone: 'err' });
      toast({ message: 'three', action: { label: 'View cart', href: '/cart' } });
      toast({ message: 'four', ms: 10000 });
    });
    const region = screen.getByRole('region', { name: 'Notifications' });
    expect(within(region).queryByText('one')).not.toBeInTheDocument();
    expect(within(region).getByText('three')).toBeInTheDocument();
    expect(within(region).getByRole('link', { name: 'View cart' })).toHaveAttribute(
      'href',
      '/cart',
    );
    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(within(region).queryByText('two')).not.toBeInTheDocument();
    expect(within(region).getByText('four')).toBeInTheDocument();
    fireEvent.click(within(region).getByRole('button', { name: 'Dismiss' }));
    expect(within(region).queryByText('four')).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe('TrustItems', () => {
  it.each(['strip', 'row', 'list'] as const)('renders 4 items in %s layout, EN + BN', (layout) => {
    const { container, rerender } = render(<TrustItems lang="en" site={null} layout={layout} />);
    expect(container.querySelectorAll('li')).toHaveLength(4);
    expect(screen.getByText('Cash on delivery')).toBeInTheDocument();
    expect(screen.getByText('Delivery all over Bangladesh')).toBeInTheDocument();
    rerender(<TrustItems lang="bn" site={null} layout={layout} />);
    expect(screen.getByText('ক্যাশ অন ডেলিভারি')).toBeInTheDocument();
  });
});

describe('SectionHead, Reveal, HScroll, States', () => {
  it('SectionHead shows the link only with href + label and an extra slot', () => {
    const { rerender } = render(<SectionHead title="Flash" extra={<b>slot</b>} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Flash' })).toBeInTheDocument();
    rerender(<SectionHead title="Flash" href="/offers" linkLabel="See all" id="x" />);
    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/offers');
  });
  it('Reveal applies the reveal classes', () => {
    const { container, rerender } = render(<Reveal>x</Reveal>);
    expect(container.firstChild).toHaveClass('bdc-reveal');
    rerender(
      <Reveal as="ul" stagger className="k">
        <li>x</li>
      </Reveal>,
    );
    expect(container.firstChild).toHaveClass('bdc-reveal-kids', 'k');
  });
  it('HScroll is a labelled focusable region with children', () => {
    render(
      <HScroll ariaLabel="Rail" lang="en" itemWidth="compact">
        <span>a</span>
      </HScroll>,
    );
    const r = screen.getByRole('region', { name: 'Rail' });
    expect(r).toHaveAttribute('tabindex', '0');
    expect(r).toHaveAttribute('data-item', 'compact');
    expect(screen.getByText('a')).toBeInTheDocument();
  });
  it('States: icon art and alert role', () => {
    const { container } = render(
      <>
        <EmptyState lang="en" title="Nothing" icon="heart" />
        <ErrorState lang="en" />
      </>,
    );
    expect(container.querySelectorAll('.bdc-empty__art')).toHaveLength(2);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
