import { describe, expect, it } from 'vitest';
import { drawAxisBounds, strokeEstimates } from './drawEstimate';

describe('strokeEstimates', () => {
  it('sets a single hidden category when the stroke starts there', () => {
    expect(strokeEstimates(null, { at: 3, value: 10.5 }, 2, 6)).toEqual({ 3: '10.500' });
  });

  it('fills the categories a fast stroke skipped, in a straight line', () => {
    expect(strokeEstimates({ at: 2, value: 10 }, { at: 5, value: 40 }, 2, 6)).toEqual({
      2: '10.000',
      3: '20.000',
      4: '30.000',
      5: '40.000',
    });
  });

  it('never draws on the given categories or past the last one', () => {
    expect(strokeEstimates({ at: 0, value: 0 }, { at: 8, value: 80 }, 3, 6)).toEqual({
      3: '30.000',
      4: '40.000',
      5: '50.000',
    });
    expect(strokeEstimates(null, { at: 1, value: 5 }, 3, 6)).toEqual({});
  });

  it('fills backwards strokes too', () => {
    expect(strokeEstimates({ at: 4, value: 40 }, { at: 3, value: 20 }, 2, 6)).toEqual({
      3: '20.000',
      4: '40.000',
    });
  });
});

describe('drawAxisBounds', () => {
  it('pads the visible range so there is room to draw past the line', () => {
    expect(drawAxisBounds([100, 200], [])).toEqual({ min: 50, max: 250 });
  });

  it('is built from the values given to it only, so a hidden actual cannot move it', () => {
    expect(drawAxisBounds([100, 200], [])).toEqual(drawAxisBounds([200, 100], []));
  });

  it('widens only when an estimate lies outside the padded range', () => {
    expect(drawAxisBounds([100, 200], [120, 140])).toEqual({ min: 50, max: 250 });
    expect(drawAxisBounds([100, 200], [10, 400])).toEqual({ min: 10, max: 400 });
  });

  it('rounds the bounds to a tidy step so no axis label carries floating-point noise', () => {
    const { min, max } = drawAxisBounds([930.61, 1063.546], []);
    expect(min).toBe(860);
    expect(max).toBe(1140);
  });

  it('copes with a flat or empty series', () => {
    expect(drawAxisBounds([50, 50], [])).toEqual({ min: 25, max: 75 });
    expect(drawAxisBounds([], [])).toEqual({ min: 0, max: 1 });
  });
});
