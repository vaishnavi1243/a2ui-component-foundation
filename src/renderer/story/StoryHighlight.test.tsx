import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { LinkedBinding } from '../components/linkedHighlight';
import { ComponentType, WaterfallStepKind } from '../types';

const captured = vi.hoisted(() => ({ linked: [] as Array<LinkedBinding | undefined> }));
vi.mock('../components/useChart', () => ({
  useChart: (_part: unknown, _build: unknown, _onClick: unknown, linked?: LinkedBinding) => {
    captured.linked.push(linked);
    return { current: null };
  },
}));

const {
  StackedBarChartPart,
  DonutChartPart,
  HeatmapChartPart,
  WaterfallChartPart,
  TreemapChartPart,
} = await import('../components/chartParts');
const { StoryStepPart } = await import('./StoryStepPart');
const { stackedBarLinks, heatmapLinks, waterfallLinks, donutLinks, treemapLinks, withFocus } =
  await import('../components/linkedHighlight');

const stacked = {
  id: 's',
  type: ComponentType.StackedBarChart,
  title: 'T',
  unit: 'U',
  categories: ['Q1'],
  series: [{ name: 'BU-01', points: ['1'] }],
} as never;

const latest = () => captured.linked[captured.linked.length - 1];

describe('StoryStepPart linked highlight', () => {
  it('gives subscribed charts a binding and shows no clear button until something is clicked', () => {
    captured.linked = [];
    render(
      <StoryStepPart headline="H" caption="C" testId="st">
        <StackedBarChartPart part={stacked} testId="sb" />
      </StoryStepPart>,
    );
    expect(latest()?.active).toBeNull();
    expect(screen.queryByTestId('st-clear-highlight')).not.toBeInTheDocument();
  });

  it('toggles a sticky highlight, announces it, and clears by button and by Escape', async () => {
    const user = userEvent.setup();
    render(
      <StoryStepPart headline="H" caption="C" testId="st">
        <StackedBarChartPart part={stacked} testId="sb" />
      </StoryStepPart>,
    );
    act(() => latest()?.toggle('BU-01'));
    expect(latest()?.active).toBe('BU-01');
    expect(screen.getByTestId('st-highlight-status')).toHaveTextContent('Highlighting BU-01');
    await user.click(screen.getByRole('button', { name: 'Clear highlight' }));
    expect(latest()?.active).toBeNull();
    expect(screen.getByTestId('st-highlight-status')).toHaveTextContent('');

    act(() => latest()?.toggle('BU-01'));
    fireEvent.keyDown(screen.getByTestId('st'), { key: 'Escape' });
    expect(latest()?.active).toBeNull();
    act(() => latest()?.toggle('BU-01'));
    act(() => latest()?.toggle('BU-01'));
    expect(latest()?.active).toBeNull();
  });

  it('shows a hover without the clear button, and a click wins over a later hover', () => {
    render(
      <StoryStepPart headline="H" caption="C" testId="st">
        <StackedBarChartPart part={stacked} testId="sb" />
      </StoryStepPart>,
    );
    act(() => latest()?.hover('BU-02'));
    expect(latest()?.active).toBe('BU-02');
    expect(screen.queryByTestId('st-clear-highlight')).not.toBeInTheDocument();
    act(() => latest()?.toggle('BU-01'));
    act(() => latest()?.hover('BU-03'));
    expect(latest()?.active).toBe('BU-01');
  });

  it('shares one highlight between charts of the same step', () => {
    captured.linked = [];
    const donut = {
      id: 'd',
      type: ComponentType.DonutChart,
      title: 'T',
      unit: 'U',
      slices: [{ label: 'BU-01', value: '1' }],
    } as never;
    render(
      <StoryStepPart headline="H" caption="C">
        <StackedBarChartPart part={stacked} testId="sb" />
        <DonutChartPart part={donut} testId="dn" />
      </StoryStepPart>,
    );
    act(() => captured.linked[0]?.toggle('BU-01'));
    expect(latest()?.active).toBe('BU-01');
    expect(captured.linked.slice(-2).map((binding) => binding?.active)).toEqual(['BU-01', 'BU-01']);
  });

  it('is a no-op outside a story step', () => {
    captured.linked = [];
    render(<StackedBarChartPart part={stacked} testId="sb" />);
    expect(captured.linked.every((binding) => binding === undefined)).toBe(true);
    expect(screen.queryByRole('button', { name: 'Clear highlight' })).not.toBeInTheDocument();
  });

  it('renders every other chart type without a step as before', () => {
    render(
      <>
        <HeatmapChartPart
          part={
            { id: 'h', type: ComponentType.HeatmapChart, title: 'T', unit: 'U', cells: [] } as never
          }
        />
        <WaterfallChartPart
          part={
            {
              id: 'w',
              type: ComponentType.WaterfallChart,
              title: 'T',
              unit: 'U',
              steps: [],
            } as never
          }
        />
        <TreemapChartPart
          part={
            { id: 't', type: ComponentType.TreemapChart, title: 'T', unit: 'U', nodes: [] } as never
          }
        />
      </>,
    );
    expect(captured.linked.slice(-3).every((binding) => binding === undefined)).toBe(true);
  });
});

describe('linked chart configs', () => {
  it('stacked bar highlights the series named and reads the series of an event', () => {
    const links = stackedBarLinks(stacked);
    expect(links.entityOf({ seriesName: 'BU-02', name: 'Q1' })).toBe('BU-02');
    expect(links.actions('BU-02')).toEqual([{ seriesName: 'BU-02' }]);
    expect(links.focus).toBe('series');
  });

  it('heatmap maps a cell to its row and a row to its cells', () => {
    const links = heatmapLinks({
      id: 'h',
      type: ComponentType.HeatmapChart,
      title: 'T',
      unit: 'U',
      cells: [
        { row: 'BU-01', column: 'A', value: '1' },
        { row: 'BU-02', column: 'A', value: '2' },
        { row: 'BU-01', column: 'B', value: '3' },
      ],
    } as never);
    expect(links.entityOf({ data: [1, 0, 3] })).toBe('BU-01');
    expect(links.entityOf({ data: [0, 9, 3] })).toBeUndefined();
    expect(links.actions('BU-01')).toEqual([{ seriesIndex: 0, dataIndex: [0, 2] }]);
    expect(links.actions('BU-99')).toEqual([{ seriesIndex: 0, dataIndex: [] }]);
  });

  it('waterfall highlights the bar of a step in both visible series', () => {
    const links = waterfallLinks({
      id: 'w',
      type: ComponentType.WaterfallChart,
      title: 'T',
      unit: 'U',
      steps: [
        { label: 'Start', value: '1', kind: WaterfallStepKind.Total },
        { label: 'BU-01', value: '1', kind: WaterfallStepKind.Change },
      ],
    } as never);
    expect(links.actions('BU-01')).toEqual([
      { seriesIndex: 1, dataIndex: [1] },
      { seriesIndex: 2, dataIndex: [1] },
    ]);
  });

  it('donut and treemap highlight by name', () => {
    expect(donutLinks({} as never).actions('BU-01')).toEqual([{ seriesIndex: 0, name: 'BU-01' }]);
    expect(treemapLinks({} as never).entityOf({ name: 'BU-01' })).toBe('BU-01');
  });

  it('withFocus sets the focus on every series and keeps an existing emphasis', () => {
    const option = withFocus(
      { series: [{ type: 'bar' }, { type: 'bar', emphasis: { scale: false } }] },
      'self',
    );
    expect(option).toEqual({
      series: [
        { type: 'bar', emphasis: { focus: 'self' } },
        { type: 'bar', emphasis: { focus: 'self', scale: false } },
      ],
    });
  });
});
