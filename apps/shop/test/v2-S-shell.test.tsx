import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ apiGet: vi.fn() }));

vi.mock('~/lib/api', () => ({ apiGet: mocks.apiGet }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('~/features/account/session', () => ({ useSession: () => ({ ready: true, me: null }) }));
vi.mock('~/features/cart/store', () => ({
  useCart: () => null,
  mayHaveCart: () => false,
  refreshCart: vi.fn(),
}));

import { AnnouncementBar, annKey } from '~/components/shell/AnnouncementBar';
import { BottomNav } from '~/components/shell/BottomNav';
import { Footer } from '~/components/shell/Footer';
import { UtilityBar } from '~/components/shell/UtilityBar';
import { categoryGlyph } from '~/features/shell/glyphs';
import { MegaMenu, splitColumns } from '~/features/shell/MegaMenu';
import { MobileMenu } from '~/features/shell/MobileMenu';
import { openMenu } from '~/features/shell/menu';
import type { CategoryNode, SiteStatus } from '~/lib/types';

const node = (id: string, children: CategoryNode[] = [], extra: Partial<CategoryNode> = {}) =>
  ({
    id,
    slug: id,
    nameEn: id.toUpperCase(),
    nameBn: null,
    level: 1,
    chipColor: null,
    image: null,
    icon: null,
    children,
    ...extra,
  }) as CategoryNode;

const site = (over: Partial<SiteStatus> = {}): SiteStatus =>
  ({
    maintenance: { enabled: false, message: { en: '', bn: '' } },
    announcement: null,
    customerOtpRequired: false,
    flags: {},
    ...over,
  }) as unknown as SiteStatus;

beforeEach(() => {
  localStorage.clear();
  mocks.apiGet.mockResolvedValue({ items: [] });
});

describe('AnnouncementBar', () => {
  const ann = {
    text: { en: 'Winter Fest', bn: 'উইন্টার ফেস্ট' },
    link: '/offers',
    endsAt: null,
  };

  it('renders the text as a link and keys dismissal by text', () => {
    render(<AnnouncementBar lang="bn" site={site({ announcement: ann })} />);
    expect(screen.getByRole('link', { name: 'উইন্টার ফেস্ট' })).toHaveAttribute('href', '/bn/offers');
    expect(annKey('a')).not.toBe(annKey('b'));
  });

  it('hides after dismiss and stays hidden on the next mount', () => {
    const { unmount } = render(<AnnouncementBar lang="en" site={site({ announcement: ann })} />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss announcement' }));
    expect(screen.queryByText('Winter Fest')).toBeNull();
    unmount();
    render(<AnnouncementBar lang="en" site={site({ announcement: ann })} />);
    expect(screen.queryByText('Winter Fest')).toBeNull();
  });

  it('is hidden when the end time has passed', () => {
    render(
      <AnnouncementBar
        lang="en"
        site={site({ announcement: { ...ann, endsAt: '2020-01-01T00:00:00Z' } })}
      />,
    );
    expect(screen.queryByText('Winter Fest')).toBeNull();
  });

  it('renders nothing without an announcement', () => {
    const { container } = render(<AnnouncementBar lang="en" site={site()} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('UtilityBar', () => {
  it('hides hotline and WhatsApp when the contact is empty', () => {
    render(<UtilityBar lang="en" site={site({ contact: { hotline: '', email: '' } })} />);
    expect(screen.queryByText('Hotline')).toBeNull();
    expect(screen.queryByText('WhatsApp')).toBeNull();
    expect(screen.getByRole('link', { name: /Track order/ })).toHaveAttribute('href', '/track');
  });

  it('shows hotline and WhatsApp links when set', () => {
    render(
      <UtilityBar
        lang="en"
        site={site({ contact: { hotline: '09600-000000', email: '', whatsapp: '8801700000000' } })}
      />,
    );
    expect(screen.getByRole('link', { name: /09600-000000/ })).toHaveAttribute(
      'href',
      'tel:09600000000',
    );
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
      'href',
      'https://wa.me/8801700000000',
    );
  });
});

describe('Footer', () => {
  it('omits empty contact blocks, social and address', async () => {
    render(await Footer({ lang: 'en', site: site({ contact: { hotline: '', email: '' } }) }));
    expect(screen.queryByText('Follow us')).toBeNull();
    expect(screen.queryByText('WhatsApp')).toBeNull();
    expect(screen.queryByText(/mailto/)).toBeNull();
  });

  it('shows contact, social and sorts CMS pages into Company / Customer care', async () => {
    mocks.apiGet.mockResolvedValue({
      items: [
        { slug: 'about', titleEn: 'About us', titleBn: null },
        { slug: 'returns', titleEn: 'Returns and refunds', titleBn: null },
      ],
    });
    render(
      await Footer({
        lang: 'en',
        site: site({
          contact: {
            hotline: '09600-000000',
            email: 'help@shopname.test',
            whatsapp: '8801700000000',
            address: { en: 'House 12, Dhaka', bn: '' },
            social: { facebook: 'https://facebook.com/x', youtube: '' },
          },
        }),
      }),
    );
    expect(screen.getByRole('link', { name: 'Facebook' })).toHaveAttribute(
      'href',
      'https://facebook.com/x',
    );
    expect(screen.queryByRole('link', { name: 'YouTube' })).toBeNull();
    expect(screen.getByText('House 12, Dhaka')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'help@shopname.test' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Returns and refunds' })).toHaveAttribute(
      'href',
      '/pages/returns',
    );
    expect(screen.getByRole('link', { name: 'About us' })).toBeInTheDocument();
  });
});

describe('mega menu + drawer', () => {
  const tree = [
    node('electronics', [
      node('phones', [node('smartphones')]),
      node('appliances', [node('kitchen', [node('rice-cookers')])]),
    ]),
    node('fashion'),
  ];

  it('splitColumns keeps every group once', () => {
    const cols = splitColumns(tree[0]?.children ?? [], 3);
    expect(
      cols
        .flat()
        .map((c) => c.id)
        .sort(),
    ).toEqual(['appliances', 'phones']);
  });

  it('categoryGlyph picks a glyph from the name', () => {
    expect(categoryGlyph({ slug: 'mobile-phones', nameEn: 'Phones' })).toBe('smartphone');
    expect(categoryGlyph({ slug: 'x', nameEn: 'Mystery' })).toBe('tag');
  });

  it('mega menu opens on click, switches category on hover and closes on Escape', () => {
    render(<MegaMenu tree={tree} lang="en" />);
    const btn = screen.getByRole('button', { name: /All categories/ });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'SMARTPHONES' })).toHaveAttribute(
      'href',
      '/c/smartphones',
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
  });

  it('drawer opens through openMenu(), expands a category and closes on Escape', () => {
    render(<MobileMenu lang="en" site={site()} tree={tree} />);
    const dialog = screen.getByRole('dialog', { hidden: true });
    expect(dialog).toHaveAttribute('inert');
    act(() => openMenu());
    expect(dialog).not.toHaveAttribute('inert');
    fireEvent.click(screen.getByRole('button', { name: /ELECTRONICS/ }));
    expect(screen.getByRole('link', { name: /View all: ELECTRONICS/ })).toHaveAttribute(
      'href',
      '/c/electronics',
    );
    expect(screen.getByRole('button', { name: /PHONES/ })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(dialog).toHaveAttribute('inert');
  });
});

describe('BottomNav', () => {
  it('has five items and the Categories item opens the drawer', () => {
    const on = vi.fn();
    window.addEventListener('bdc:menu', on);
    render(<BottomNav lang="en" />);
    expect(screen.getAllByRole('link')).toHaveLength(5);
    fireEvent.click(screen.getByRole('link', { name: 'Categories' }));
    expect(on).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    window.removeEventListener('bdc:menu', on);
  });
});
