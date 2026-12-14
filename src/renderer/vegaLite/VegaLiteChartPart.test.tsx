import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VegaLiteChartComponent, VegaLiteMark } from '../types';
import { REVENUE_BY_UNIT } from './mock';

const embed = vi.hoisted(() => vi.fn());
vi.mock('vega-embed', () => ({ default: embed }));

const { VegaLiteChartPart, VEGA_UNAVAILABLE_TEXT } = await import('./VegaLiteChartPart');

const finalize = vi.fn();

describe('VegaLiteChartPart', () => {
  // An earlier test's chart is unmounted by the library's own cleanup, after afterEach: start clean.
  beforeEach(() => finalize.mockClear());

  afterEach(() => {
    vi.clearAllMocks();
    embed.mockReset();
  });

  it('draws the chart with fixed options and lists the exact values beside it', async () => {
    embed.mockResolvedValue({ finalize });
    render(<VegaLiteChartPart part={REVENUE_BY_UNIT} testId="vl" />);
    await waitFor(() => expect(screen.getByTestId('vl')).toHaveAttribute('data-status', 'drawn'));
    const [, spec, options] = embed.mock.calls[0] ?? [];
    expect(spec.data.values).toHaveLength(3);
    // The fixed options, plus the theme's config (its palette, text and axes) read from the design system.
    expect(options).toEqual({
      actions: false,
      renderer: 'svg',
      mode: 'vega-lite',
      config: expect.objectContaining({ background: 'transparent', range: expect.anything() }),
    });
    expect(screen.getByTestId('vl-row-1')).toHaveTextContent('BU-02');
    expect(screen.getByTestId('vl-row-1')).toHaveTextContent('2475.705');
  });

  it('finalises the view when it goes away and when the data changes', async () => {
    embed.mockResolvedValue({ finalize });
    const { rerender, unmount } = render(<VegaLiteChartPart part={REVENUE_BY_UNIT} testId="vl" />);
    await waitFor(() => expect(embed).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId('vl')).toHaveAttribute('data-status', 'drawn'));
    const changed: VegaLiteChartComponent = {
      ...REVENUE_BY_UNIT,
      data: [{ businessUnit: 'BU-09', revenue: '1.000' }],
    };
    rerender(<VegaLiteChartPart part={changed} testId="vl" />);
    await waitFor(() => expect(embed).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.getByTestId('vl')).toHaveAttribute('data-status', 'drawn'));
    expect(finalize).toHaveBeenCalledTimes(1); // the first view, finalised when the data changed
    unmount();
    expect(finalize).toHaveBeenCalledTimes(2); // the second, finalised when the chart went away
  });

  it('says so and shows the values when the library cannot draw', async () => {
    embed.mockRejectedValue(new Error('no'));
    render(<VegaLiteChartPart part={REVENUE_BY_UNIT} testId="vl" />);
    await waitFor(() =>
      expect(screen.getByTestId('vl-unavailable')).toHaveTextContent(VEGA_UNAVAILABLE_TEXT),
    );
    expect(screen.getByTestId('vl-values')).not.toHaveClass('sr-only');
  });

  it('refuses an invalid description without ever calling the library', () => {
    render(
      <VegaLiteChartPart part={{ ...REVENUE_BY_UNIT, mark: 'text' as VegaLiteMark }} testId="vl" />,
    );
    expect(screen.getByTestId('vl')).toHaveAttribute('data-status', 'refused');
    expect(screen.getByTestId('vl-unavailable')).toBeInTheDocument();
    expect(embed).not.toHaveBeenCalled();
  });

  it('handles an empty dataset as unavailable, not as a blank chart', () => {
    render(<VegaLiteChartPart part={{ ...REVENUE_BY_UNIT, data: [] }} testId="vl" />);
    expect(screen.getByTestId('vl-unavailable')).toBeInTheDocument();
    expect(embed).not.toHaveBeenCalled();
  });

  it('does not let a late drawing outlive an unmounted chart', async () => {
    let settle: (value: { finalize: () => void }) => void = () => undefined;
    embed.mockReturnValue(new Promise((resolve) => (settle = resolve)));
    const { unmount } = render(<VegaLiteChartPart part={REVENUE_BY_UNIT} testId="vl" />);
    await waitFor(() => expect(embed).toHaveBeenCalled());
    unmount();
    settle({ finalize });
    await waitFor(() => expect(finalize).toHaveBeenCalledTimes(1));
  });
});
