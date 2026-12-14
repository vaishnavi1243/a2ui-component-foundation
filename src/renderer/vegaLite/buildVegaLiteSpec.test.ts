import { describe, expect, it } from 'vitest';
import { VegaLiteFieldType, VegaLiteMark, type VegaLiteChartComponent } from '../types';
import { REVENUE_BY_UNIT } from './mock';
import {
  buildVegaLiteSpec,
  checkVegaLiteChart,
  MAX_VEGA_ROWS,
  PLOT_SUFFIX,
  VegaLiteProblem,
} from './buildVegaLiteSpec';

const withPart = (changes: Partial<VegaLiteChartComponent>) => ({ ...REVENUE_BY_UNIT, ...changes });

describe('buildVegaLiteSpec', () => {
  it('builds a specification with the rows inline and a numeric copy used only to place marks', () => {
    const built = buildVegaLiteSpec(REVENUE_BY_UNIT);
    if (!built.ok) throw new Error('expected a specification');
    const spec = built.spec as {
      data: { values: Array<Record<string, unknown>> };
      encoding: Record<string, any>;
      mark: any;
    };
    expect(spec.mark).toEqual({ type: 'bar', tooltip: true });
    expect(spec.data.values[1]).toEqual({
      businessUnit: 'BU-02',
      revenue: '2475.705',
      [`revenue${PLOT_SUFFIX}`]: 2475.705,
    });
    expect(spec.encoding.y.field).toBe(`revenue${PLOT_SUFFIX}`);
    // the tooltip names the exact string fields, never the numeric copies
    expect(spec.encoding.tooltip.map((entry: { field: string }) => entry.field)).toEqual([
      'businessUnit',
      'revenue',
    ]);
  });

  it('keeps categories in the order the server gave them', () => {
    const built = buildVegaLiteSpec(REVENUE_BY_UNIT);
    if (!built.ok) throw new Error('expected a specification');
    const encoding = built.spec.encoding as Record<string, { sort?: null }>;
    expect(encoding.x?.sort).toBeNull();
    expect(encoding.y).not.toHaveProperty('sort');
  });

  it('carries no URL, transform, expression, signal or script', () => {
    const built = buildVegaLiteSpec(REVENUE_BY_UNIT);
    if (!built.ok) throw new Error('expected a specification');
    const text = JSON.stringify(built.spec);
    for (const forbidden of [
      '"url"',
      '"transform"',
      '"expr"',
      '"signal"',
      'http://',
      '<script',
      'javascript:',
    ]) {
      expect(text).not.toContain(forbidden);
    }
    expect(Object.keys(built.spec)).not.toContain('datasets');
  });

  it('refuses a mark outside the closed list', () => {
    expect(checkVegaLiteChart(withPart({ mark: 'text' as VegaLiteMark }))).toBe(
      VegaLiteProblem.UnknownMark,
    );
  });

  it('refuses a field name that is not a plain identifier', () => {
    const x = { field: 'datum.x + alert(1)', type: VegaLiteFieldType.Nominal };
    expect(checkVegaLiteChart(withPart({ encoding: { ...REVENUE_BY_UNIT.encoding, x } }))).toBe(
      VegaLiteProblem.BadField,
    );
  });

  it('refuses a field that is not in every row and a quantity that is not an exact decimal', () => {
    expect(checkVegaLiteChart(withPart({ data: [{ businessUnit: 'BU-01' }] }))).toBe(
      VegaLiteProblem.FieldNotInData,
    );
    expect(
      checkVegaLiteChart(withPart({ data: [{ businessUnit: 'BU-01', revenue: '1e3' }] })),
    ).toBe(VegaLiteProblem.NotADecimal);
    expect(
      checkVegaLiteChart(
        withPart({ data: [{ businessUnit: 'BU-01', revenue: 12 as unknown as string }] }),
      ),
    ).toBe(VegaLiteProblem.FieldNotInData);
  });

  it('refuses no rows and too many rows', () => {
    expect(checkVegaLiteChart(withPart({ data: [] }))).toBe(VegaLiteProblem.NoData);
    const many = Array.from({ length: MAX_VEGA_ROWS + 1 }, () => ({
      businessUnit: 'a',
      revenue: '1',
    }));
    expect(checkVegaLiteChart(withPart({ data: many }))).toBe(VegaLiteProblem.TooManyRows);
  });

  it('reads a heatmap and a coloured series: the colour channel is encoded and checked too', () => {
    const heat = withPart({
      mark: VegaLiteMark.Rect,
      encoding: {
        x: { field: 'quarter', type: VegaLiteFieldType.Ordinal },
        y: { field: 'businessUnit', type: VegaLiteFieldType.Nominal },
        color: { field: 'revenue', type: VegaLiteFieldType.Quantitative },
      },
      data: [{ quarter: 'Q1', businessUnit: 'BU-01', revenue: '10.5' }],
    });
    const built = buildVegaLiteSpec(heat);
    expect(
      built.ok && (built.spec.encoding as Record<string, { field: string }>).color?.field,
    ).toBe(`revenue${PLOT_SUFFIX}`);
    expect(
      checkVegaLiteChart({
        ...heat,
        encoding: {
          ...heat.encoding,
          color: { field: 'missing', type: VegaLiteFieldType.Nominal },
        },
      }),
    ).toBe(VegaLiteProblem.FieldNotInData);
  });
});
