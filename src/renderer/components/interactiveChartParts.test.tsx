import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentType } from '../types';

vi.mock('./useChart', () => ({ useChart: () => ({ current: null }) }));

const { BarRaceChartPart, YouDrawItChartPart } = await import('./interactiveChartParts');
const { BAR_RACE_STEP_MS } = await import('./useBarRace');

const race = {
  id: 'a',
  type: ComponentType.BarRaceChart as const,
  title: 'T',
  unit: 'U',
  frames: [
    { period: '2023', entries: [{ label: 'A', value: '1.10' }] },
    { period: '2024', entries: [{ label: 'A', value: '2.20' }] },
    { period: '2025', entries: [{ label: 'A', value: '3.30' }] },
  ],
};

const stubMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', () => ({
    matches: reduce,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('BarRaceChartPart', () => {
  it('steps with previous and next and announces the period politely', async () => {
    const user = userEvent.setup();
    render(<BarRaceChartPart testId="br" part={race} />);
    expect(screen.getByTestId('br-status')).toHaveTextContent('Showing 2023');
    expect(screen.getByTestId('br-previous')).toBeDisabled();
    await user.click(screen.getByTestId('br-next'));
    expect(screen.getByTestId('br-status')).toHaveTextContent('Showing 2024');
    expect(screen.getByTestId('br-status')).toHaveAttribute('aria-live', 'polite');
  });

  it('moves with the labelled period slider', () => {
    render(<BarRaceChartPart testId="br" part={race} />);
    const slider = screen.getByLabelText('Period');
    expect(slider).toHaveAttribute('type', 'range');
    fireEvent.change(slider, { target: { value: '2' } });
    expect(screen.getByTestId('br-period')).toHaveTextContent('2025');
    expect(screen.getByTestId('br-next')).toBeDisabled();
  });

  it('keeps every frame in the screen-reader table, as given', () => {
    render(<BarRaceChartPart testId="br" part={race} />);
    expect(screen.getByTestId('br-frame-1-entry-0')).toHaveTextContent('2024A2.20');
  });

  it('plays on from the viewer, stops at the last frame and does not start by itself', () => {
    stubMotion(false);
    vi.useFakeTimers();
    render(<BarRaceChartPart testId="br" part={race} />);
    act(() => vi.advanceTimersByTime(BAR_RACE_STEP_MS * 3));
    expect(screen.getByTestId('br-period')).toHaveTextContent('2023');
    fireEvent.click(screen.getByTestId('br-play'));
    expect(screen.getByTestId('br-play')).toHaveTextContent('Pause');
    act(() => vi.advanceTimersByTime(BAR_RACE_STEP_MS));
    expect(screen.getByTestId('br-period')).toHaveTextContent('2024');
    act(() => vi.advanceTimersByTime(BAR_RACE_STEP_MS * 5));
    expect(screen.getByTestId('br-period')).toHaveTextContent('2025');
    expect(screen.getByTestId('br-play')).toHaveTextContent('Play');
  });

  it('offers no Play with reduced motion, only the stepper', () => {
    stubMotion(true);
    render(<BarRaceChartPart testId="br" part={race} />);
    expect(screen.queryByTestId('br-play')).not.toBeInTheDocument();
    expect(screen.getByTestId('br-next')).toBeInTheDocument();
  });
});

describe('YouDrawItChartPart', () => {
  const part = {
    id: 'a',
    type: ComponentType.YouDrawItChart as const,
    title: 'T',
    unit: 'U',
    seriesName: 'Revenue',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    points: ['10.5', '12.25', '987.65', '654.32'],
    revealFrom: 2,
  };

  it('keeps the hidden actual values out of the page until the reveal', () => {
    const { container } = render(<YouDrawItChartPart testId="yd" part={part} />);
    expect(container.textContent).toContain('12.25');
    expect(container.textContent).not.toContain('987.65');
    expect(container.textContent).not.toContain('654.32');
    expect(screen.queryByTestId('yd-row-2')).not.toBeInTheDocument();
  });

  it('offers one labelled number input per hidden period and a Reveal button', () => {
    render(<YouDrawItChartPart testId="yd" part={part} />);
    expect(screen.getByLabelText('Your estimate for Q3')).toHaveAttribute('type', 'number');
    expect(screen.getByLabelText('Your estimate for Q4')).toBeInTheDocument();
    expect(screen.queryByLabelText('Your estimate for Q2')).not.toBeInTheDocument();
  });

  it('shows the actual values beside the typed estimates after Reveal, with no other maths', async () => {
    const user = userEvent.setup();
    const { container } = render(<YouDrawItChartPart testId="yd" part={part} />);
    await user.type(screen.getByLabelText('Your estimate for Q3'), '900.5');
    await user.click(screen.getByRole('button', { name: 'Reveal' }));
    expect(container.textContent).toContain('987.65');
    expect(screen.getByTestId('yd-row-2')).toHaveTextContent('Q3987.65900.5');
    expect(screen.queryByRole('button', { name: 'Reveal' })).not.toBeInTheDocument();
    expect(screen.getByTestId('yd-revealed')).toBeInTheDocument();
  });

  it('clears the typed estimates with Clear estimate before the reveal', async () => {
    const user = userEvent.setup();
    render(<YouDrawItChartPart testId="yd" part={part} />);
    const input = screen.getByLabelText('Your estimate for Q3');
    await user.type(input, '900.5');
    expect(input).toHaveValue(900.5);
    await user.click(screen.getByRole('button', { name: 'Clear estimate' }));
    expect(input).toHaveValue(null);
  });

  it('marks the chart as drawable until the reveal, and not when nothing is hidden', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<YouDrawItChartPart testId="yd" part={part} />);
    expect(screen.getByTestId('yd-canvas').className).toContain('cursor-crosshair');
    await user.click(screen.getByRole('button', { name: 'Reveal' }));
    expect(screen.getByTestId('yd-canvas').className).not.toContain('cursor-crosshair');
    rerender(<YouDrawItChartPart testId="yd2" part={{ ...part, revealFrom: 4 }} />);
    expect(screen.getByTestId('yd2-canvas').className).not.toContain('cursor-crosshair');
  });

  it('shows no controls when nothing is hidden', () => {
    render(<YouDrawItChartPart testId="yd" part={{ ...part, revealFrom: 4 }} />);
    expect(screen.queryByTestId('yd-controls')).not.toBeInTheDocument();
    expect(screen.getByTestId('yd-row-3')).toHaveTextContent('654.32');
  });
});
