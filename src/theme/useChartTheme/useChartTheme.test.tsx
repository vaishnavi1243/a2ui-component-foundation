import { act, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useChartTheme } from './useChartTheme';

const Probe = () => {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useChartTheme(ref);
  return (
    <div style={{ ['--chart-1' as string]: '#101010' }}>
      <div ref={ref} data-testid="probe">
        <span data-testid="first">{theme?.palette[0] ?? 'none'}</span>
      </div>
    </div>
  );
};

describe('useChartTheme', () => {
  it('reads the theme once the element exists', async () => {
    render(<Probe />);
    await waitFor(() => expect(screen.getByTestId('first')).toHaveTextContent('#101010'));
  });

  it('reads again when a theme token changes on the element, so a theme switch restyles charts', async () => {
    render(<Probe />);
    await waitFor(() => expect(screen.getByTestId('first')).toHaveTextContent('#101010'));
    act(() => screen.getByTestId('probe').parentElement?.style.setProperty('--chart-1', '#202020'));
    await waitFor(() => expect(screen.getByTestId('first')).toHaveTextContent('#202020'));
  });

  it('keeps the same theme object when only unrelated attributes change, so a chart is not rebuilt', async () => {
    const seen: unknown[] = [];
    const Spy = () => {
      const ref = useRef<HTMLDivElement>(null);
      const theme = useChartTheme(ref);
      seen.push(theme);
      return <div ref={ref} data-testid="spy" />;
    };
    render(<Spy />);
    await waitFor(() => expect(seen.at(-1)).not.toBeNull());
    const settled = seen.at(-1);
    act(() => screen.getByTestId('spy').style.setProperty('width', '10px'));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(seen.at(-1)).toBe(settled);
  });
});
