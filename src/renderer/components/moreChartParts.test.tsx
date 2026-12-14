import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ComponentType, PackedBubbleLayout } from '../types';

vi.mock('./useChart', () => ({ useChart: () => ({ current: null }) }));

const {
  BubbleChartPart,
  BulletChartPart,
  BumpChartPart,
  PackedBubbleChartPart,
  PictogramChartPart,
  RadarChartPart,
  SankeyChartPart,
  SunburstChartPart,
  iconFill,
} = await import('./moreChartParts');

describe('PackedBubbleChartPart', () => {
  const part = {
    id: 'a',
    type: ComponentType.PackedBubbleChart as const,
    title: 'T',
    unit: 'U',
    layout: PackedBubbleLayout.Beeswarm,
    sizeLabel: 'Revenue',
    groupLabel: 'Region',
    valueLabel: 'Margin',
    points: [{ label: 'A', size: '10.50', group: 'North', value: '4.25' }],
  };

  it('keeps every given figure in the page, including the measure on the beeswarm', () => {
    render(<PackedBubbleChartPart testId="pb" part={part} />);
    expect(screen.getByTestId('pb-point-0')).toHaveTextContent('ANorth10.504.25');
  });

  it('leaves the measure out of the figures unless the beeswarm uses it', () => {
    render(
      <PackedBubbleChartPart testId="pb" part={{ ...part, layout: PackedBubbleLayout.Packed }} />,
    );
    expect(screen.getByTestId('pb-point-0')).toHaveTextContent('ANorth10.50');
    expect(screen.getByTestId('pb-point-0')).not.toHaveTextContent('4.25');
  });

  it('says so when there is nothing to draw', () => {
    render(<PackedBubbleChartPart testId="pb" part={{ ...part, points: [] }} />);
    expect(screen.getByTestId('pb-empty')).toBeInTheDocument();
  });
});

describe('more chart parts', () => {
  it('bullet lists actual, target and bands exactly as given', () => {
    render(
      <BulletChartPart
        testId="bu"
        part={{
          id: 'a',
          type: ComponentType.BulletChart,
          title: 'T',
          unit: 'U',
          rows: [{ label: 'Rev', actual: '270.50', target: '250.00', ranges: ['150.0', '300.0'] }],
        }}
      />,
    );
    expect(screen.getByTestId('bu-row-0')).toHaveTextContent('Rev270.50250.00150.0300.0');
    expect(screen.getByTestId('bu-canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('radar tabulates each axis with its max and profile values', () => {
    render(
      <RadarChartPart
        testId="ra"
        part={{
          id: 'a',
          type: ComponentType.RadarChart,
          title: 'T',
          unit: 'U',
          axes: [{ name: 'Cost', max: '10.0' }],
          profiles: [{ name: 'Plan', values: ['7.50'] }],
        }}
      />,
    );
    expect(screen.getByTestId('ra-axis-0')).toHaveTextContent('Cost10.07.50');
  });

  it('pictogram draws the icons, fills the last one partially and prints the legend and value', () => {
    render(
      <PictogramChartPart
        testId="pi"
        part={{
          id: 'a',
          type: ComponentType.PictogramChart,
          title: 'T',
          unit: 'units',
          perIcon: '100',
          rows: [{ label: 'North', value: '250.00', icons: 3, partial: '0.5' }],
        }}
      />,
    );
    expect(screen.getByTestId('pi-row-0-icon-0')).toHaveAttribute('data-fill', '1');
    expect(screen.getByTestId('pi-row-0-icon-2')).toHaveAttribute('data-fill', '0.5');
    expect(screen.getByTestId('pi-row-0-value')).toHaveTextContent('250.00');
    expect(screen.getByTestId('pi-legend')).toHaveTextContent('One icon = 100 units');
  });

  it('pictogram keeps the partial fill between 0 and 1 and full when it is unreadable', () => {
    expect(iconFill('1.7')).toBe(1);
    expect(iconFill('-2')).toBe(0);
    expect(iconFill('')).toBe(1);
  });

  it('pictogram shows an empty state without rows', () => {
    render(
      <PictogramChartPart
        testId="pi"
        part={{
          id: 'a',
          type: ComponentType.PictogramChart,
          title: 'T',
          unit: 'u',
          perIcon: '1',
          rows: [],
        }}
      />,
    );
    expect(screen.getByTestId('pi-empty')).toBeInTheDocument();
  });

  it('bubble lists x, y and size under their labels', () => {
    render(
      <BubbleChartPart
        testId="bb"
        part={{
          id: 'a',
          type: ComponentType.BubbleChart,
          title: 'T',
          unit: 'U',
          xLabel: 'Cost',
          yLabel: 'Revenue',
          sizeLabel: 'Heads',
          points: [{ label: 'BU-01', x: '1.10', y: '2.20', size: '400' }],
        }}
      />,
    );
    expect(screen.getByRole('columnheader', { name: 'Heads' })).toBeInTheDocument();
    expect(screen.getByTestId('bb-point-0')).toHaveTextContent('BU-011.102.20400');
  });

  it('sankey lists each link with node labels and the given value', () => {
    render(
      <SankeyChartPart
        testId="sk"
        part={{
          id: 'a',
          type: ComponentType.SankeyChart,
          title: 'T',
          unit: 'U',
          nodes: [
            { id: 'n1', label: 'Revenue' },
            { id: 'n2', label: 'Cost' },
          ],
          links: [{ source: 'n1', target: 'n2', value: '12.50' }],
        }}
      />,
    );
    expect(screen.getByTestId('sk-link-0')).toHaveTextContent('RevenueCost12.50');
  });

  it('bump lists the rank of each series per category', () => {
    render(
      <BumpChartPart
        testId="bm"
        part={{
          id: 'a',
          type: ComponentType.BumpChart,
          title: 'T',
          categories: ['Q1'],
          series: [
            { name: 'A', ranks: [1] },
            { name: 'B', ranks: [2] },
          ],
        }}
      />,
    );
    expect(screen.getByTestId('bm-category-0')).toHaveTextContent('Q112');
  });

  it('sunburst lists nodes with their parent label and given value', () => {
    render(
      <SunburstChartPart
        testId="sb"
        part={{
          id: 'a',
          type: ComponentType.SunburstChart,
          title: 'T',
          unit: 'U',
          nodes: [
            { id: 'a', parent: null, label: 'All', value: '100.00' },
            { id: 'b', parent: 'a', label: 'North', value: '60.50' },
          ],
        }}
      />,
    );
    expect(screen.getByTestId('sb-node-b')).toHaveTextContent('AllNorth60.50');
  });
});
