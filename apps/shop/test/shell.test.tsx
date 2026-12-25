import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

import { AnnouncementBar } from '~/components/shell/AnnouncementBar';
import { DrawerTree } from '~/components/shell/DrawerTree';
import type { DrawerNode } from '~/components/shell/drawer-nodes';
import { MobileMenu } from '~/components/shell/MobileMenu';
import { ThemeInit } from '~/components/shell/ThemeInit';
import { ThemeSwitch } from '~/components/shell/ThemeToggle';

const node = (id: string, children: DrawerNode[] = []): DrawerNode => ({
  id,
  href: `/c/${id}`,
  name: `Cat ${id}`,
  icon: null,
  children,
});

afterEach(() => {
  sessionStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('DrawerTree', () => {
  it('expands a root in place and links to its children', () => {
    render(<DrawerTree lang="en" nodes={[node('a', [node('b', [node('c')])]), node('z')]} />);
    expect(screen.queryByRole('link', { name: 'Cat b' })).toBeNull();
    // a leaf root is a plain link
    expect(screen.getByRole('link', { name: /Cat z/ })).toHaveAttribute('href', '/c/z');
    const btn = screen.getByRole('button', { name: /Cat a/ });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Cat b' })).toHaveAttribute('href', '/c/b');
    expect(screen.getByRole('link', { name: 'Cat c' })).toHaveAttribute('href', '/c/c');
    expect(screen.getByRole('link', { name: 'View all' })).toHaveAttribute('href', '/c/a');
    fireEvent.click(btn);
    expect(screen.queryByRole('link', { name: 'Cat b' })).toBeNull();
  });
});

describe('MobileMenu', () => {
  it('opens the drawer from the menu button, closes on Esc and on a link click', async () => {
    render(<MobileMenu lang="en" tree={[node('a')]} hotline="09611-000000" />);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const dlg = await screen.findByRole('dialog');
    expect(dlg).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Track order/ })).toHaveAttribute('href', '/track');
    expect(screen.getByRole('link', { name: /09611-000000/ })).toHaveAttribute(
      'href',
      'tel:09611000000',
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(await screen.findByRole('link', { name: /Cat a/ }));
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('hides the hotline and the category section when there is no data', async () => {
    render(<MobileMenu lang="en" tree={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    await screen.findByRole('dialog');
    expect(screen.queryByText('Shop by category')).toBeNull();
    expect(screen.queryByText(/Hotline/)).toBeNull();
  });
});

describe('ThemeSwitch', () => {
  it('toggles html[data-theme] and the bdc_theme cookie', () => {
    document.documentElement.dataset.theme = 'light';
    render(<ThemeSwitch lang="en" />);
    const sw = screen.getByRole('switch', { name: 'Dark mode' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.cookie).toContain('bdc_theme=dark');
  });
});

describe('ThemeInit', () => {
  afterEach(() => {
    // biome-ignore lint/suspicious/noDocumentCookie: test cleanup
    document.cookie = 'bdc_theme=; path=/; max-age=0';
  });

  it('applies the saved theme when the inline script did not run (not-found pages)', () => {
    delete document.documentElement.dataset.theme;
    // biome-ignore lint/suspicious/noDocumentCookie: same cookie the shop writes
    document.cookie = 'bdc_theme=dark; path=/';
    render(<ThemeInit />);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('leaves a theme that is already set alone', () => {
    document.documentElement.dataset.theme = 'light';
    // biome-ignore lint/suspicious/noDocumentCookie: same cookie the shop writes
    document.cookie = 'bdc_theme=dark; path=/';
    render(<ThemeInit />);
    expect(document.documentElement.dataset.theme).toBe('light');
  });
});

describe('AnnouncementBar', () => {
  const site = (text: string) =>
    ({
      announcement: { text: { en: text, bn: null }, link: null },
    }) as never;

  it('renders nothing without an announcement', () => {
    const { container } = render(<AnnouncementBar lang="en" site={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('dismisses for the session', () => {
    const { rerender } = render(<AnnouncementBar lang="en" site={site('Big sale')} />);
    expect(screen.getByText('Big sale')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss announcement' }));
    expect(screen.queryByText('Big sale')).toBeNull();
    // a remount with the same text stays dismissed; new text shows again
    rerender(<AnnouncementBar lang="en" site={site('Other text')} />);
    expect(screen.getByText('Other text')).toBeInTheDocument();
  });
});
