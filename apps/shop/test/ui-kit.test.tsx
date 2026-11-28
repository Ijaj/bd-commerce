import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  AddButton,
  Button,
  Countdown,
  Drawer,
  pageWindow,
  QtyStepper,
  splitRemaining,
  Tabs,
  ToastProvider,
  useToast,
} from '~/components/ui';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function DrawerHost({ onClose }: { onClose: () => void }) {
  return (
    <Drawer open onClose={onClose} label="Menu" title="Menu">
      <button type="button">Inside</button>
    </Drawer>
  );
}
function AddHost() {
  const [q, setQ] = useState(0);
  return (
    <AddButton qty={q} onAdd={() => setQ(1)} onQtyChange={setQ}>
      Add
    </AddButton>
  );
}
function ToastTrigger() {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show('Added to cart')}>
      fire
    </button>
  );
}

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = '';
});

describe('Button', () => {
  it('renders a link when href is set and a button otherwise', () => {
    const { rerender } = render(<Button href="/cart">Cart</Button>);
    expect(screen.getByRole('link', { name: 'Cart' })).toHaveAttribute('href', '/cart');
    rerender(<Button>Go</Button>);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('type', 'button');
  });
  it('does not fire when disabled or loading', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    rerender(
      <Button loading onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
  it('blocks a disabled link', () => {
    const onClick = vi.fn();
    render(
      <Button href="/x" disabled onClick={onClick}>
        Go
      </Button>,
    );
    const a = screen.getByRole('link');
    expect(a).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(a);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Drawer', () => {
  it('opens as a dialog, locks scroll, closes on Escape', async () => {
    const onClose = vi.fn();
    render(<DrawerHost onClose={onClose} />);
    const dlg = await screen.findByRole('dialog');
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('traps Tab inside the panel', async () => {
    render(<DrawerHost onClose={() => undefined} />);
    await screen.findByRole('dialog');
    const inside = screen.getByRole('button', { name: 'Inside' });
    inside.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    // last focusable wraps to the first (the close button)
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  });
});

describe('Tabs', () => {
  const items = [
    { id: 'a', label: 'One', panel: <p>panel one</p> },
    { id: 'b', label: 'Two', panel: <p>panel two</p> },
    { id: 'c', label: 'Three', panel: <p>panel three</p> },
  ];
  it('moves with arrow keys, Home and End', () => {
    render(<Tabs items={items} label="Sections" />);
    const [one, two, three] = screen.getAllByRole('tab');
    expect(one).toHaveAttribute('aria-selected', 'true');
    expect(one).toHaveAttribute('tabindex', '0');
    expect(two).toHaveAttribute('tabindex', '-1');
    fireEvent.keyDown(one as HTMLElement, { key: 'ArrowRight' });
    expect(two).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('panel two')).toBeInTheDocument();
    fireEvent.keyDown(two as HTMLElement, { key: 'End' });
    expect(three).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(three as HTMLElement, { key: 'ArrowRight' });
    expect(one).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(one as HTMLElement, { key: 'ArrowLeft' });
    expect(three).toHaveAttribute('aria-selected', 'true');
  });
  it('reports changes in controlled mode', () => {
    const onChange = vi.fn();
    render(<Tabs items={items} value="a" onChange={onChange} label="Sections" />);
    fireEvent.click(screen.getByRole('tab', { name: 'Two' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('QtyStepper', () => {
  it('respects min and max', () => {
    const onChange = vi.fn();
    const { rerender } = render(<QtyStepper value={1} min={1} max={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    rerender(<QtyStepper value={3} min={1} max={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });
  it('shows Bangla digits', () => {
    render(<QtyStepper value={12} onChange={() => undefined} lang="bn" />);
    expect(screen.getByText('১২')).toBeInTheDocument();
  });
});

describe('AddButton', () => {
  it('morphs into a stepper and removes at 0', () => {
    render(<AddHost />);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByRole('group', { name: 'Quantity' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});

describe('Countdown', () => {
  it('splits milliseconds', () => {
    expect(splitRemaining(90_061_000)).toEqual({ d: 1, h: 1, m: 1, s: 1, done: false });
    expect(splitRemaining(-5)).toEqual({ d: 0, h: 0, m: 0, s: 0, done: true });
  });
  it('formats and ticks, in Bangla digits too', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const end = new Date('2026-01-01T01:02:05Z').toISOString();
    const { container, rerender } = render(<Countdown endsAt={end} />);
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', '1 Hrs 2 Min 5 Sec');
    expect(container.textContent).toContain('01');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', '1 Hrs 2 Min 3 Sec');
    rerender(<Countdown endsAt={end} lang="bn" />);
    expect(screen.getByRole('timer').textContent).toContain('০১');
  });
  it('calls onEnd once at zero', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const onEnd = vi.fn();
    render(<Countdown endsAt={Date.now() + 2000} onEnd={onEnd} />);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe('Toast', () => {
  it('shows and auto-hides after 2.6s', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('fire'));
    expect(screen.getByText('Added to cart')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.getByText('Added to cart')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByText('Added to cart')).not.toBeInTheDocument();
  });
});

describe('Accordion + pagination helper', () => {
  it('toggles panels with aria-expanded', () => {
    render(
      <Accordion
        items={[
          { id: 'a', title: 'Specs', content: <p>spec body</p> },
          { id: 'b', title: 'Warranty', content: <p>warranty body</p> },
        ]}
      />,
    );
    const specs = screen.getByRole('button', { name: 'Specs' });
    expect(specs).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(specs);
    expect(specs).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Warranty' }));
    expect(specs).toHaveAttribute('aria-expanded', 'false');
  });
  it('windows page numbers', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(5, 10)).toEqual([1, 'gap', 4, 5, 6, 'gap', 10]);
  });
});
