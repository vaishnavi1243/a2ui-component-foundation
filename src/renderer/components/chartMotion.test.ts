import { afterEach, describe, expect, it, vi } from 'vitest';
import { chartMotion, ENTRANCE_DURATION_MS } from './chartMotion';

afterEach(() => vi.unstubAllGlobals());

describe('chartMotion', () => {
  it('draws the marks in by default', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(chartMotion()).toMatchObject({
      animation: true,
      animationDuration: ENTRANCE_DURATION_MS,
    });
  });

  it('does not move for a viewer who prefers reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(chartMotion()).toEqual({ animation: false });
  });
});
