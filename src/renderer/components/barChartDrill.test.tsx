import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ComponentType, type BarChartComponent } from '../types';

const captured = vi.hoisted(() => ({ onClick: undefined as ((name: string) => void) | undefined }));
vi.mock('./useChart', () => ({
  useChart: (_part: unknown, _build: unknown, onClick?: (name: string) => void) => {
    captured.onClick = onClick;
    return { current: null };
  },
}));

const { BarChartPart } = await import('./surfaceParts');

const part: BarChartComponent = {
  id: 'chart',
  type: ComponentType.BarChart,
  title: 'Revenue by business unit',
  unit: 'INR million',
  bars: [
    { label: 'BU-01', value: '1420.245', drill: 'revenue_unit_bu_01' },
    { label: 'BU-02', value: '2475.705', drill: 'revenue_unit_bu_02' },
    { label: 'BU-77', value: '10' },
  ],
};

describe('BarChartPart drill-down', () => {
  it('sends the bar that was clicked on the chart, but only a bar that has a drill id', () => {
    const onDrill = vi.fn();
    render(<BarChartPart part={part} testId="chart" onDrill={onDrill} drillHint="Click a bar." />);
    captured.onClick?.('BU-02');
    expect(onDrill).toHaveBeenCalledExactlyOnceWith(part.bars[1]);
    captured.onClick?.('BU-77'); // no drill id: inert
    captured.onClick?.('unknown');
    expect(onDrill).toHaveBeenCalledTimes(1);
  });

  it('offers the same drill by keyboard, tells the user the bars can be clicked, and shows exact values', async () => {
    const onDrill = vi.fn();
    render(<BarChartPart part={part} testId="chart" onDrill={onDrill} drillHint="Click a bar." />);
    expect(screen.getByTestId('chart-drill-hint')).toHaveTextContent('Click a bar.');
    const user = userEvent.setup();
    await user.click(screen.getByTestId('chart-bar-BU-01-open'));
    expect(onDrill).toHaveBeenCalledExactlyOnceWith(part.bars[0]);
    expect(screen.queryByTestId('chart-bar-BU-77-open')).not.toBeInTheDocument();
    expect(screen.getByTestId('chart-bar-BU-02')).toHaveTextContent('2475.705');
  });

  it('does nothing and shows no hint or button when no drill handler is given', () => {
    render(<BarChartPart part={part} testId="chart" />);
    expect(captured.onClick).toBeUndefined();
    expect(screen.queryByTestId('chart-drill-hint')).not.toBeInTheDocument();
    expect(screen.queryByTestId('chart-bar-BU-01-open')).not.toBeInTheDocument();
  });
});
