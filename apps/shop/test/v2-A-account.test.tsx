import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { cleanCode } from '~/features/account/lib';
import { OtpField } from '~/features/account/OtpField';
import { ReferralCard } from '~/features/account/ReferralCard';
import { OrderList } from '~/features/orders/OrderList';
import { inFilter, progressStep, statusTone } from '~/features/orders/status';
import type { OrderList as OrderListData } from '~/features/orders/types';
import { dict } from '~/i18n';

vi.mock('next/link', () => ({
  default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...p}>
      {children}
    </a>
  ),
}));
vi.mock('next/navigation', () => ({
  usePathname: () => '/account/orders',
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

const mk = (orderNo: string, status: OrderListData['items'][number]['status']) => ({
  orderNo,
  placedAt: '2026-10-24T12:19:00.000Z',
  status,
  grandTotalP: 100000,
  itemCount: 2,
  firstImage: null,
});
const data: OrderListData = {
  items: [
    mk('2610-00001', 'processing'),
    mk('2610-00002', 'delivered'),
    mk('2610-00003', 'cancelled'),
  ],
  total: 3,
  page: 1,
  limit: 10,
};

describe('order status helpers', () => {
  it('maps statuses to tones, filters and progress', () => {
    expect(statusTone('shipped')).toBe('ship');
    expect(statusTone('completed')).toBe('done');
    expect(statusTone('delivery_failed')).toBe('ret');
    expect(inFilter('on_hold', 'confirm')).toBe(true);
    expect(inFilter('delivered', 'way')).toBe(false);
    expect(progressStep('delivered')).toEqual({ done: 5, now: null, bad: false });
  });
});

describe('OrderList filters', () => {
  it('filters by chip and by order number', () => {
    render(<OrderList lang="en" data={data} basePath="/account/orders" />);
    expect(screen.getAllByRole('link', { name: /2610-0000/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: /Delivered/ }));
    expect(screen.getAllByRole('link', { name: /2610-0000/ })).toHaveLength(1);
    expect(screen.getByRole('link', { name: /2610-00002/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^All/ }));
    fireEvent.change(screen.getByLabelText('Search orders'), { target: { value: '00003' } });
    expect(screen.getAllByRole('link', { name: /2610-0000/ })).toHaveLength(1);
    fireEvent.change(screen.getByLabelText('Search orders'), { target: { value: 'zzz' } });
    expect(screen.getByText('No orders match.')).toBeInTheDocument();
  });
});

function Harness() {
  const [v, setV] = useState('');
  return (
    <OtpField
      lang="bn"
      label="6-digit code"
      value={v}
      onChange={(e) => setV(cleanCode(e.target.value))}
    />
  );
}

describe('OtpField', () => {
  it('is one labelled one-time-code input that accepts pasted Bangla digits', () => {
    render(<Harness />);
    const input = screen.getByLabelText('6-digit code');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    fireEvent.change(input, { target: { value: '১২৩৪৫৬৭' } });
    expect(input).toHaveValue('123456');
  });
});

describe('ReferralCard (C106)', () => {
  const title = dict('en').v2.account.dash.referTitle;

  it('renders nothing for a non-affiliate (no link)', () => {
    const { container } = render(
      <ReferralCard lang="en" joinHref="/account/affiliate" link={null} stats={null} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText(title)).toBeNull();
  });

  it('shows the tracked link and numbers for a joined affiliate', () => {
    render(
      <ReferralCard
        lang="en"
        joinHref="/account/affiliate"
        link="https://bdcommerce.example/?ref=MONI11"
        stats={{ clicks: 4, orders: 1, paidP: 50000 }}
      />,
    );
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText('bdcommerce.example/?ref=MONI11')).toBeInTheDocument();
  });
});
