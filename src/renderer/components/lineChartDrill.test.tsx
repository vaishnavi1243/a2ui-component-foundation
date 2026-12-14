import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComponentType, type LineChartComponent } from '../types';

const captured = vi.hoisted(() => ({ onClick: undefined as ((name: string) => void) | undefined }));
vi.mock('./useChart', () => ({
  useChart: (_part: unknown, _build: unknown, onClick?: (name: string) => void) => {
    captured.onClick = onClick;
    return { current: null };
  },
}));

const { LineChartPart } = await import('./surfaceParts');

const part: LineChartComponent = {
  id: 'line',
  type: ComponentType.LineChart,
  title: 'Revenue by month',
  unit: 'INR million',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [{ name: 'Revenue', points: ['1', '2', '3'] }],
  drills: ['p0', null, 'p2'],
};

describe('LineChartPart drill-down', () => {
  it('sends the next step of the point clicked on the chart, never one for a point with none', () => {
    const onDrill = vi.fn();
    render(<LineChartPart part={part} testId="line" onDrill={onDrill} />);
    captured.onClick?.('Jan');
    captured.onClick?.('Feb');
    captured.onClick?.('nope');
    expect(onDrill.mock.calls).toEqual([['p0']]);
  });

  it('offers the same drill by keyboard in the values table, only on points that have one', async () => {
    const onDrill = vi.fn();
    render(<LineChartPart part={part} testId="line" onDrill={onDrill} />);
    await userEvent.setup().click(screen.getByTestId('line-point-Mar-open'));
    expect(onDrill).toHaveBeenCalledWith('p2');
    expect(screen.queryByTestId('line-point-Feb-open')).not.toBeInTheDocument();
  });

  it('draws no drill when the page handles no actions', () => {
    render(<LineChartPart part={part} testId="line" />);
    expect(captured.onClick).toBeUndefined();
    expect(screen.queryByTestId('line-point-Jan-open')).not.toBeInTheDocument();
  });
});
