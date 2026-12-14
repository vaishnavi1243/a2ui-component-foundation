import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LinkedBinding } from './linkedHighlight';

const chart = vi.hoisted(() => ({
  setOption: vi.fn(),
  dispatchAction: vi.fn(),
  on: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
}));
vi.mock('echarts/core', () => ({ init: () => chart, use: () => undefined }));

const { useChart } = await import('./useChart');

const binding = (active: string | null): LinkedBinding => ({
  focus: 'self',
  entityOf: (event) => event.name,
  actions: (entity) => [{ seriesIndex: 0, name: entity }],
  active,
  hover: vi.fn(),
  toggle: vi.fn(),
});

const PART = {};
const buildOption = () => ({ series: [{ type: 'pie' }] });

const Probe = ({ linked }: { linked?: LinkedBinding }) => {
  const host = useChart(PART, buildOption, undefined, linked);
  return <div ref={host} />;
};

describe('useChart linked highlight', () => {
  it('dispatches highlight with the entity name, downplays when cleared, and wires the events', () => {
    chart.dispatchAction.mockClear();
    chart.on.mockClear();
    const { rerender } = render(<Probe linked={binding(null)} />);
    expect(chart.setOption).toHaveBeenCalledWith({
      series: [{ type: 'pie', emphasis: { focus: 'self' } }],
    });
    rerender(<Probe linked={binding('BU-01')} />);
    expect(chart.dispatchAction).toHaveBeenCalledWith({
      type: 'highlight',
      seriesIndex: 0,
      name: 'BU-01',
    });
    rerender(<Probe linked={binding(null)} />);
    expect(chart.dispatchAction).toHaveBeenLastCalledWith({ type: 'downplay' });
    expect(chart.on.mock.calls.map(([event]) => event)).toEqual(['mouseover', 'mouseout', 'click']);
  });

  it('dispatches nothing and wires no events without a binding', () => {
    chart.dispatchAction.mockClear();
    chart.on.mockClear();
    render(<Probe />);
    expect(chart.dispatchAction).not.toHaveBeenCalled();
    expect(chart.on).not.toHaveBeenCalled();
  });
});
