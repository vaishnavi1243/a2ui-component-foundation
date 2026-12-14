import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ComponentType, WaterfallStepKind } from '../types';

vi.mock('./useChart', () => ({ useChart: () => ({ current: null }) }));

const {
  DonutChartPart,
  GaugeChartPart,
  HeatmapChartPart,
  ScatterChartPart,
  StackedBarChartPart,
  TreemapChartPart,
  WaterfallChartPart,
} = await import('./chartParts');

describe('chart parts', () => {
  it('scatter lists the exact values and derives child ids from testId', () => {
    render(
      <ScatterChartPart
        testId="sc"
        part={{
          id: 'a',
          type: ComponentType.ScatterChart,
          title: 'T',
          unit: 'U',
          points: [{ label: 'BU-01', x: '1.10', y: '2.20' }],
        }}
      />,
    );
    expect(screen.getByTestId('sc-point-0')).toHaveTextContent('BU-011.102.20');
    expect(screen.getByTestId('sc-canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('heatmap tabulates cells and leaves a missing pair empty', () => {
    render(
      <HeatmapChartPart
        testId="hm"
        part={{
          id: 'a',
          type: ComponentType.HeatmapChart,
          title: 'T',
          unit: 'U',
          cells: [
            { row: 'R1', column: 'C1', value: '1.50' },
            { row: 'R2', column: 'C2', value: '2.50' },
          ],
        }}
      />,
    );
    const row = screen.getByTestId('hm-row-R1');
    expect(row.querySelectorAll('td')[0]).toHaveTextContent('1.50');
    expect(row.querySelectorAll('td')[1]).toHaveTextContent('');
  });

  it('stacked bar lists each series per category', () => {
    render(
      <StackedBarChartPart
        part={{
          id: 'a',
          type: ComponentType.StackedBarChart,
          title: 'T',
          unit: 'U',
          categories: ['Q1'],
          series: [{ name: 'A', points: ['9.90'] }],
        }}
      />,
    );
    expect(screen.getByTestId('stacked-bar-chart-category-Q1')).toHaveTextContent('9.90');
  });

  it('gauge prints value, range and target as given', () => {
    render(
      <GaugeChartPart
        part={{
          id: 'a',
          type: ComponentType.GaugeChart,
          title: 'T',
          unit: 'percent',
          value: '82.50',
          max: '100.00',
          target: { label: 'Plan', value: '90.0' },
        }}
      />,
    );
    expect(screen.getByTestId('gauge-chart-value')).toHaveTextContent('82.50');
    expect(screen.getByTestId('gauge-chart-target')).toHaveTextContent('Target: Plan 90.0');
  });

  it('shows an empty state and no canvas without data', () => {
    render(
      <StackedBarChartPart
        part={{
          id: 'a',
          type: ComponentType.StackedBarChart,
          title: 'T',
          unit: 'U',
          categories: [],
          series: [],
        }}
      />,
    );
    expect(screen.getByTestId('stacked-bar-chart-empty')).toBeInTheDocument();
    expect(screen.queryByTestId('stacked-bar-chart-canvas')).not.toBeInTheDocument();
  });

  it('donut lists each slice as given', () => {
    render(
      <DonutChartPart
        part={{
          id: 'a',
          type: ComponentType.DonutChart,
          title: 'T',
          unit: 'U',
          slices: [{ label: 'Product', value: '60.50' }],
        }}
      />,
    );
    expect(screen.getByTestId('donut-chart-slice-Product')).toHaveTextContent('Product60.50');
    expect(screen.getByTestId('donut-chart-canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('waterfall says increase, decrease or total in words, with the given value', () => {
    render(
      <WaterfallChartPart
        part={{
          id: 'a',
          type: ComponentType.WaterfallChart,
          title: 'T',
          unit: 'U',
          steps: [
            { label: 'Open', value: '10.00', kind: WaterfallStepKind.Total },
            { label: 'Up', value: '2.50', kind: WaterfallStepKind.Change },
            { label: 'Down', value: '-1.50', kind: WaterfallStepKind.Change },
          ],
        }}
      />,
    );
    expect(screen.getByTestId('waterfall-chart-step-0')).toHaveTextContent('OpenTotal10.00');
    expect(screen.getByTestId('waterfall-chart-step-1')).toHaveTextContent('UpIncrease2.50');
    expect(screen.getByTestId('waterfall-chart-step-2')).toHaveTextContent('DownDecrease-1.50');
  });

  it('treemap lists group, label and value as given', () => {
    render(
      <TreemapChartPart
        part={{
          id: 'a',
          type: ComponentType.TreemapChart,
          title: 'T',
          unit: 'U',
          nodes: [{ label: 'Rent', value: '3.50', group: 'Fixed' }],
        }}
      />,
    );
    expect(screen.getByTestId('treemap-chart-node-0')).toHaveTextContent('FixedRent3.50');
  });

  it('new parts show an empty state without data', () => {
    render(
      <DonutChartPart
        part={{ id: 'a', type: ComponentType.DonutChart, title: 'T', unit: 'U', slices: [] }}
      />,
    );
    expect(screen.getByTestId('donut-chart-empty')).toBeInTheDocument();
  });
});
