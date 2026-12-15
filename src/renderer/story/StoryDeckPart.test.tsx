import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StoryMode } from '../types';
import { StoryDeckPart } from './StoryDeckPart';
import { StoryStepPart } from './StoryStepPart';

const steps = ['One', 'Two', 'Three'].map((name) => (
  <StoryStepPart key={name} headline={name} caption={`${name} caption`} testId={`s-${name}`} />
));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('StoryDeckPart CLICK', () => {
  it('omits redundant progress boxes while keeping the step controls', () => {
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.queryByRole('list', { name: 'Story progress' })).not.toBeInTheDocument();
    expect(screen.getByTestId('d-previous')).toBeInTheDocument();
    expect(screen.getByTestId('d-next')).toBeInTheDocument();
  });

  it('shows one step, steps with the buttons and disables them at the ends', async () => {
    const user = userEvent.setup();
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 1 of 3');
    expect(screen.getByTestId('d-previous')).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'One' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Two' })).not.toBeInTheDocument();
    await user.click(screen.getByTestId('d-next'));
    expect(screen.getByRole('heading', { name: 'Two' })).toBeInTheDocument();
    await user.click(screen.getByTestId('d-next'));
    expect(screen.getByTestId('d-next')).toBeDisabled();
  });

  it('moves with the arrow keys from the step controls', async () => {
    const user = userEvent.setup();
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    screen.getByTestId('d-next').focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('heading', { name: 'Two' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Two' })).toHaveFocus();
    screen.getByTestId('d-previous').focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('heading', { name: 'One' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'One' })).toHaveFocus();
  });

  it('clamps the position when the step list gets shorter', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    await user.click(screen.getByTestId('d-next'));
    await user.click(screen.getByTestId('d-next'));
    rerender(<StoryDeckPart title="Story" steps={steps.slice(0, 2)} testId="d" />);
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 2 of 2');
    expect(screen.getByRole('heading', { name: 'Two' })).toBeInTheDocument();
  });

  it('shows an empty state without steps', () => {
    render(<StoryDeckPart title="Story" steps={[]} testId="d" />);
    expect(screen.getByTestId('d-empty')).toBeInTheDocument();
    expect(screen.getByTestId('d-empty').tagName).toBe('OUTPUT');
  });

  it('skips the fade under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    fireEvent.click(screen.getByTestId('d-next'));
    expect(screen.getByTestId('d-stage')).toHaveClass('opacity-100');
  });
});

describe('StoryDeckPart accessibility', () => {
  it('announces the current step and omits the redundant progress list', () => {
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 1 of 3');
    expect(screen.queryByRole('list', { name: 'Story progress' })).not.toBeInTheDocument();
  });

  it('announces the current step in one polite live output, not the whole stage', async () => {
    const user = userEvent.setup();
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    const indicator = screen.getByTestId('d-indicator');
    expect(indicator.tagName).toBe('OUTPUT');
    expect(screen.getByTestId('d-stage')).not.toHaveAttribute('aria-live');
    await user.click(screen.getByTestId('d-next'));
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 2 of 3');
    expect(screen.getAllByRole('status')).toContain(indicator);
  });

  it('supports Home and End from the step controls', async () => {
    const user = userEvent.setup();
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    screen.getByTestId('d-next').focus();
    await user.keyboard('{End}');
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 3 of 3');
    expect(screen.getByRole('heading', { name: 'Three' })).toHaveFocus();
    screen.getByTestId('d-previous').focus();
    await user.keyboard('{Home}');
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 1 of 3');
    expect(screen.getByRole('heading', { name: 'One' })).toHaveFocus();
  });

  it('moves focus to the new step heading after a change, and not on first render', async () => {
    const user = userEvent.setup();
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(document.body).toHaveFocus();
    await user.click(screen.getByTestId('d-next'));
    expect(screen.getByRole('heading', { name: 'Two' })).toHaveFocus();
    await user.click(screen.getByTestId('d-next'));
    expect(screen.getByRole('heading', { name: 'Three' })).toHaveFocus();
    await user.click(screen.getByTestId('d-previous'));
    await user.click(screen.getByTestId('d-previous'));
    expect(screen.getByRole('heading', { name: 'One' })).toHaveFocus();
  });

  it('never traps focus: Tab leaves the deck and Shift+Tab comes back through the current dot', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">before</button>
        <StoryDeckPart title="Story" steps={steps} testId="d" />
        <button type="button">after</button>
      </>,
    );
    await user.click(screen.getByTestId('d-next'));
    await user.tab();
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByTestId('d-next')).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByTestId('d-previous')).toHaveFocus();
  });

  it('leaves the arrow keys alone inside a step (a chart keeps its own keys)', () => {
    const withChart = [
      <StoryStepPart key="a" headline="One" caption="c" testId="s-a">
        <button type="button">inside</button>
      </StoryStepPart>,
      <StoryStepPart key="b" headline="Two" caption="c" testId="s-b" />,
    ];
    render(<StoryDeckPart title="Story" steps={withChart} testId="d" />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'inside' }), { key: 'ArrowRight' });
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 1 of 2');
  });

  it('makes every control at least 44px (size-11 / h-11) and wraps at narrow widths', () => {
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.getByTestId('d-previous')).toHaveClass('h-11', 'min-w-11');
    expect(screen.getByTestId('d-next')).toHaveClass('h-11', 'min-w-11');
    expect(screen.getByTestId('d')).toHaveClass('min-w-0', 'max-w-full');
    expect(screen.getByTestId('d-stage')).toHaveClass('min-w-0');
  });

  it('communicates the current step in text, not by colour alone', () => {
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 1 of 3');
  });

  it('turns the fade off for people who ask for less motion', () => {
    render(<StoryDeckPart title="Story" steps={steps} testId="d" />);
    expect(screen.getByTestId('d-stage')).toHaveClass('motion-reduce:transition-none');
  });

  it('states an empty step in words, as a status', () => {
    render(
      <StoryDeckPart
        title="Story"
        steps={[<StoryStepPart key="a" headline="One" caption="c" testId="s-a" />]}
        testId="d"
      />,
    );
    expect(screen.getByTestId('s-a-empty')).toHaveTextContent(
      'No figures were available for this step.',
    );
  });

  it('names the deck and each scrolled step', () => {
    render(<StoryDeckPart title="Story" mode={StoryMode.Scroll} steps={steps} testId="d" />);
    expect(screen.getByRole('region', { name: 'Story' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Step 2 of 3' })).toBeInTheDocument();
  });
});

describe('StoryDeckPart SCROLL', () => {
  it('stacks every step and follows the intersection observer, re-observing on change', () => {
    const observed: string[][] = [];
    let report: ((entries: unknown[]) => void) | undefined;
    class FakeObserver {
      ids: string[] = [];
      constructor(callback: (entries: unknown[]) => void) {
        report = callback;
        observed.push(this.ids);
      }
      observe(element: Element) {
        this.ids.push(element.id);
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { rerender } = render(
      <StoryDeckPart title="Story" mode={StoryMode.Scroll} steps={steps} testId="d" />,
    );
    expect(screen.getByRole('heading', { name: 'One' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Three' })).toBeInTheDocument();
    expect(observed[0]).toHaveLength(3);
    const second = observed[0]?.[1];
    act(() => report?.([{ isIntersecting: true, target: { id: second } }]));
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 2 of 3');
    expect(screen.getByTestId('d-progress-1')).toHaveAttribute('aria-current', 'step');
    rerender(
      <StoryDeckPart title="Story" mode={StoryMode.Scroll} steps={steps.slice(0, 2)} testId="d" />,
    );
    expect(observed).toHaveLength(2);
    expect(observed[1]).toHaveLength(2);
  });

  it('works without IntersectionObserver: progress buttons scroll to the step', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<StoryDeckPart title="Story" mode={StoryMode.Scroll} steps={steps} testId="d" />);
    await user.click(screen.getByTestId('d-progress-2'));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('d-indicator')).toHaveTextContent('Step 3 of 3');
  });
});

describe('StoryStepPart', () => {
  it('renders headline, caption, children and notes as given', () => {
    render(
      <StoryStepPart
        headline="H"
        caption="C"
        notes={[{ label: 'Source', text: 'Ledger 12.50' }]}
        testId="st"
      >
        <span data-testid="child">x</span>
      </StoryStepPart>,
    );
    expect(screen.getByTestId('st-headline')).toHaveTextContent('H');
    expect(screen.getByTestId('st-caption')).toHaveTextContent('C');
    expect(screen.getByTestId('child')).toBeInTheDocument();
    expect(screen.getByTestId('st-note-0')).toHaveTextContent('SourceLedger 12.50');
  });

  it('omits the notes block when there are none', () => {
    render(<StoryStepPart headline="H" caption="C" testId="st" />);
    expect(screen.queryByTestId('st-notes')).not.toBeInTheDocument();
  });
});
