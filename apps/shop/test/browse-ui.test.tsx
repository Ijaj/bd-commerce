import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { kit } from '~/components/ui';
import { DetailTabs } from '~/features/browse/DetailTabs';
import { FilterSheet } from '~/features/browse/FilterSheet';
import { Gallery } from '~/features/browse/Gallery';
import { Pagination } from '~/features/browse/Pagination';
import { parseListingQuery } from '~/features/browse/query';
import { SortSelect } from '~/features/browse/SortSelect';
import { browseBn } from '~/features/browse/strings.bn';
import { browseEn } from '~/features/browse/strings.en';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe('Pagination', () => {
  it('renders crawlable links with prev/next and a window of pages', () => {
    render(
      <Pagination
        lang="en"
        path="/c/phones"
        q={parseListingQuery({ brand: 'walton', page: '5' })}
        page={5}
        pages={12}
      />,
    );
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/c/phones?brand=walton&page=4',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('rel', 'next');
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'href',
      '/c/phones?brand=walton',
    );
    expect(screen.getByText('5')).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByText('…')).toHaveLength(2);
  });

  it('prefixes /bn and uses Bangla digits', () => {
    render(
      <Pagination lang="bn" path="/search" q={parseListingQuery({ q: 'a' })} page={1} pages={3} />,
    );
    expect(screen.getByRole('link', { name: kit('bn').next })).toHaveAttribute(
      'href',
      '/bn/search?q=a&page=2',
    );
    expect(screen.getByText('১')).toBeInTheDocument();
  });
});

describe('SortSelect', () => {
  it('submits its GET form when the value changes and keeps other params', () => {
    const submit = vi.fn();
    HTMLFormElement.prototype.requestSubmit = submit;
    const { container } = render(
      <SortSelect
        action="/c/x"
        hidden={[['brand', 'walton']]}
        value="popular"
        options={[
          { value: 'popular', label: 'Popular' },
          { value: 'newest', label: 'Newest' },
        ]}
        label="Sort by"
        apply="Apply"
      />,
    );
    expect(container.querySelector('input[name=brand]')).toHaveValue('walton');
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'newest' } });
    expect(submit).toHaveBeenCalled();
  });
});

describe('browse strings', () => {
  it('has the same keys in English and Bangla', () => {
    expect(Object.keys(browseBn).sort()).toEqual(Object.keys(browseEn).sort());
    expect(Object.keys(browseBn.sorts)).toEqual(Object.keys(browseEn.sorts));
  });
});

describe('DetailTabs', () => {
  it('keeps every panel in the DOM and shows only the active one', () => {
    render(
      <DetailTabs
        label="Details"
        tabs={[
          { id: 'a', label: 'Description', content: <p>About text</p> },
          { id: 'b', label: 'Specs', content: <p>Spec text</p> },
        ]}
      />,
    );
    expect(screen.getByText('Spec text').closest('[role=tabpanel]')).toHaveAttribute('hidden');
    fireEvent.click(screen.getByRole('tab', { name: 'Specs' }));
    expect(screen.getByText('Spec text').closest('[role=tabpanel]')).not.toHaveAttribute('hidden');
    expect(screen.getByText('About text').closest('[role=tabpanel]')).toHaveAttribute('hidden');
  });
});

describe('Gallery', () => {
  const img = (n: number) => ({
    url320: `/c${n}`,
    url640: `/m${n}`,
    url1200: `/l${n}`,
    width: 10,
    height: 10,
    alt: `Image ${n}`,
    variantId: null,
  });
  it('moves with thumbs and swipes, clamped to the first and last image', () => {
    const onIndex = vi.fn();
    render(
      <Gallery
        images={[img(1), img(2), img(3)]}
        index={0}
        onIndex={onIndex}
        title="Tee"
        badges={[{ key: 'off', tone: 'sale', label: '-10%' }]}
        lang="en"
        labels={{
          gallery: 'Product images',
          imageN: 'Image {n} of {m}',
          showImage: 'Show image {n}',
        }}
      />,
    );
    expect(screen.getByText('-10%')).toBeInTheDocument();
    expect(screen.getByText('Image 1 of 3')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Show image 3' })[0] as HTMLElement);
    expect(onIndex).toHaveBeenLastCalledWith(2);
    const stage = screen.getByRole('group', { name: 'Product images' });
    fireEvent.touchStart(stage, { touches: [{ clientX: 200, clientY: 10 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 12 }] });
    expect(onIndex).toHaveBeenLastCalledWith(1);
    fireEvent.touchStart(stage, { touches: [{ clientX: 100, clientY: 10 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 200, clientY: 12 }] });
    expect(onIndex).toHaveBeenLastCalledWith(0);
  });
});

describe('FilterSheet', () => {
  it('opens the filter sheet and switches the results view', () => {
    const { container } = render(
      <FilterSheet
        aside={<form />}
        sheet={<form id="filters-sheet">sheet body</form>}
        count={<p>12 results</p>}
        sort={null}
        activeCount={2}
        clearHref="/c/x"
        lang="en"
        labels={{
          filter: 'Filter',
          filters: 'Filters',
          clear: 'Clear',
          show: 'Show 12 results',
          view: 'View',
          grid: 'Grid view',
          list: 'List view',
        }}
      >
        <ul />
      </FilterSheet>,
    );
    expect(screen.queryByText('sheet body')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Filter/ }));
    expect(screen.getByText('sheet body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show 12 results' })).toHaveAttribute(
      'form',
      'filters-sheet',
    );
    const results = container.querySelector('[data-view]');
    expect(results).toHaveAttribute('data-view', 'grid');
    fireEvent.click(screen.getByRole('radio', { name: 'List view' }));
    expect(results).toHaveAttribute('data-view', 'list');
  });
});
