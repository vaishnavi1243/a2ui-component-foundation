import { act, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';
import { useChartTheme } from './useChartTheme';

const Probe = () => {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useChartTheme(ref);
  return (
    <div ref={ref} data-testid="probe" style={{ ['--chart-1' as string]: '#101010' }}>
      <span data-testid="first">{theme?.palette[0] ?? 'none'}</span>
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
    act(() => screen.getByTestId('probe').style.setProperty('--chart-1', '#202020'));
    await waitFor(() => expect(screen.getByTestId('first')).toHaveTextContent('#202020'));
  });
});
