import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentType, FlourishTemplate, type FlourishChartComponent } from '../types';
import { FlourishChartPart } from './FlourishChartPart';
import { FLOURISH_LOAD_TIMEOUT_MS, FLOURISH_UNAVAILABLE_TEXT } from './flourishEmbed';

// A SHAPE fixture: this id names no real published visualization.
const PART: FlourishChartComponent = {
  id: 'flow',
  type: ComponentType.FlourishChart,
  title: 'Order flow',
  visualizationId: '1234567',
  template: FlourishTemplate.Sankey,
};

describe('FlourishChartPart', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('embeds the published visualization in a sandboxed frame with the credit Flourish asks for', () => {
    render(<FlourishChartPart part={PART} testId="fl" />);
    const frame = screen.getByTestId('fl-frame');
    expect(frame).toHaveAttribute('src', 'https://flo.uri.sh/visualisation/1234567/embed');
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');
    expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer');
    expect(frame).toHaveAttribute('title', 'Order flow');
    expect(screen.getByTestId('fl-credit').querySelector('a')).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.getByTestId('fl')).toHaveAttribute('data-status', 'loading');
  });

  it('is loaded once the frame reports it, and never then reports unavailable', () => {
    render(<FlourishChartPart part={PART} testId="fl" />);
    fireEvent.load(screen.getByTestId('fl-frame'));
    expect(screen.getByTestId('fl')).toHaveAttribute('data-status', 'loaded');
    act(() => vi.advanceTimersByTime(FLOURISH_LOAD_TIMEOUT_MS * 2));
    expect(screen.getByTestId('fl')).toHaveAttribute('data-status', 'loaded');
    expect(screen.queryByTestId('fl-unavailable')).not.toBeInTheDocument();
  });

  it('says the visualization is unavailable when the external resource never loads', () => {
    render(<FlourishChartPart part={PART} testId="fl" />);
    act(() => vi.advanceTimersByTime(FLOURISH_LOAD_TIMEOUT_MS + 1));
    expect(screen.getByTestId('fl-unavailable')).toHaveTextContent(FLOURISH_UNAVAILABLE_TEXT);
    expect(screen.queryByTestId('fl-frame')).not.toBeInTheDocument();
  });

  it('refuses an invalid reference without creating a frame', () => {
    for (const visualizationId of ['https://example.com/x', '', 'abc']) {
      const { unmount } = render(
        <FlourishChartPart part={{ ...PART, visualizationId }} testId="fl" />,
      );
      expect(screen.getByTestId('fl')).toHaveAttribute('data-status', 'refused');
      expect(screen.getByTestId('fl-unavailable')).toBeInTheDocument();
      expect(document.querySelector('iframe')).toBeNull();
      unmount();
    }
  });

  it('starts over for a different visualization', () => {
    const { rerender } = render(<FlourishChartPart part={PART} testId="fl" />);
    fireEvent.load(screen.getByTestId('fl-frame'));
    rerender(<FlourishChartPart part={{ ...PART, visualizationId: '7654321' }} testId="fl" />);
    expect(screen.getByTestId('fl')).toHaveAttribute('data-status', 'loading');
    expect(screen.getByTestId('fl-frame')).toHaveAttribute(
      'src',
      'https://flo.uri.sh/visualisation/7654321/embed',
    );
  });
});
