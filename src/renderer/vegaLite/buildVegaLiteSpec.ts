import {
  VegaLiteFieldType,
  VegaLiteMark,
  type VegaLiteChartComponent,
  type VegaLiteField,
} from '../types';

/** The Vega-Lite schema the built specification declares (a name only: nothing is fetched from it). */
export const VEGA_LITE_SCHEMA = 'https://vega.github.io/schema/vega-lite/v6.json';
export const MAX_VEGA_ROWS = 500;
export const MAX_FIELD_NAME = 60;
export const VEGA_CHART_HEIGHT = 280;
/** The suffix of the numeric copy of a quantitative field, used only to place marks. */
export const PLOT_SUFFIX = '__plot';

const FIELD_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;
const DECIMAL = /^-?\d+(\.\d+)?$/;
const MARKS: ReadonlySet<string> = new Set(Object.values(VegaLiteMark));
const TYPES: ReadonlySet<string> = new Set(Object.values(VegaLiteFieldType));

/** Why a description could not be turned into a specification. */
export enum VegaLiteProblem {
  UnknownMark = 'unknown-mark',
  BadField = 'bad-field',
  UnknownFieldType = 'unknown-field-type',
  FieldNotInData = 'field-not-in-data',
  NotADecimal = 'not-a-decimal',
  TooManyRows = 'too-many-rows',
  NoData = 'no-data',
}

export type VegaLiteBuild =
  { ok: true; spec: Record<string, unknown> } | { ok: false; problem: VegaLiteProblem };

const channelsOf = (part: VegaLiteChartComponent): VegaLiteField[] => [
  part.encoding.x,
  part.encoding.y,
  ...(part.encoding.color ? [part.encoding.color] : []),
];

const plotName = (field: VegaLiteField): string =>
  field.type === VegaLiteFieldType.Quantitative ? `${field.field}${PLOT_SUFFIX}` : field.field;

const encodeChannel = (field: VegaLiteField) => ({
  field: plotName(field),
  type: field.type,
  title: field.title ?? field.field,
  // Categories keep the order the server gave them (a ranking stays ranked); Vega-Lite would
  // otherwise sort them alphabetically.
  ...(field.type === VegaLiteFieldType.Nominal || field.type === VegaLiteFieldType.Ordinal
    ? { sort: null }
    : {}),
});

/**
 * The checks that stand between a description and a drawing: a mark from the closed list, field names
 * that are plain identifiers, every encoded field present in every row, every quantitative cell an
 * exact decimal string, a bounded number of rows. Anything else is refused with its reason.
 */
export const checkVegaLiteChart = (part: VegaLiteChartComponent): VegaLiteProblem | null => {
  if (!MARKS.has(part.mark)) return VegaLiteProblem.UnknownMark;
  if (part.data.length === 0) return VegaLiteProblem.NoData;
  if (part.data.length > MAX_VEGA_ROWS) return VegaLiteProblem.TooManyRows;
  for (const channel of channelsOf(part)) {
    if (!FIELD_NAME.test(channel.field) || channel.field.length > MAX_FIELD_NAME) {
      return VegaLiteProblem.BadField;
    }
    if (!TYPES.has(channel.type)) return VegaLiteProblem.UnknownFieldType;
    for (const row of part.data) {
      const cell = row[channel.field];
      if (typeof cell !== 'string') return VegaLiteProblem.FieldNotInData;
      if (channel.type === VegaLiteFieldType.Quantitative && !DECIMAL.test(cell)) {
        return VegaLiteProblem.NotADecimal;
      }
    }
  }
  return null;
};

/**
 * The Vega-Lite specification for a chart description. It is built here and never taken from a
 * surface: the rows go in inline (`data.values`), so there is no URL to fetch, and there is no
 * transform, expression, signal or script. A quantitative field keeps its exact string for the
 * tooltip and gets a numeric copy used only to place marks; no figure is recalculated.
 */
export const buildVegaLiteSpec = (part: VegaLiteChartComponent): VegaLiteBuild => {
  const problem = checkVegaLiteChart(part);
  if (problem !== null) return { ok: false, problem };
  const quantitative = channelsOf(part).filter(
    (channel) => channel.type === VegaLiteFieldType.Quantitative,
  );
  const values = part.data.map((row) => ({
    ...row,
    ...Object.fromEntries(
      quantitative.map((channel) => [`${channel.field}${PLOT_SUFFIX}`, Number(row[channel.field])]),
    ),
  }));
  const channels = channelsOf(part);
  return {
    ok: true,
    spec: {
      $schema: VEGA_LITE_SCHEMA,
      description: part.description ?? part.title,
      width: 'container',
      height: VEGA_CHART_HEIGHT,
      autosize: { type: 'fit', contains: 'padding' },
      data: { values },
      mark: { type: part.mark, tooltip: true },
      encoding: {
        x: encodeChannel(part.encoding.x),
        y: encodeChannel(part.encoding.y),
        ...(part.encoding.color ? { color: encodeChannel(part.encoding.color) } : {}),
        // The tooltip shows the exact strings the operation produced, never the numeric copies.
        tooltip: channels.map((channel) => ({
          field: channel.field,
          type: channel.type === VegaLiteFieldType.Quantitative ? 'nominal' : channel.type,
          title: channel.title ?? channel.field,
        })),
      },
    },
  };
};
