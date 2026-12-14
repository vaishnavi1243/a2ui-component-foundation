/** One line per component, shown under the title of its playground page. */
export const DESCRIPTIONS: Readonly<Record<string, string>> = {
  Column: 'Stacks other components of the same surface in a column.',
  Text: 'A paragraph of text, given as a string or bound to the data model.',
  Notice:
    'A short message with an information, warning or error tone, announced to assistive technology.',
  KpiCard:
    'Headline figures with an optional change against a previous period and follow-up actions.',
  FollowUpButton: 'A button that sends an A2UI action, for example to ask the next question.',
  DataTable: 'A captioned table of exact values, with left or right aligned columns.',
  BarChart:
    'Bars for a handful of categories, vertical or horizontal, optionally clickable to drill in.',
  LineChart: 'Lines over ordered categories, with an optional target line and per-point drills.',
  DonutChart: 'Shares of a whole as the slices of a ring.',
  WaterfallChart: 'How a starting total becomes an ending total through increases and decreases.',
  TreemapChart: 'Nested rectangles sized by value, grouped by a category.',
  ScatterChart: 'Points placed by two measures, to show how they move together.',
  HeatmapChart: 'A grid of cells shaded by value, for two categories against each other.',
  StackedBarChart: 'Bars split into stacked series, to compare totals and their makeup.',
  GaugeChart: 'One value on a dial between a minimum and a maximum, with an optional target.',
  VegaLiteChart: 'A bar, line, area, point or rect chart described by a small Vega-Lite encoding.',
  FlourishChart: 'An embedded Flourish visualization, referenced by its published id.',
  StoryDeck: 'A sequence of steps, paged by click or revealed as the reader scrolls.',
  StoryStep: 'One step of a story: a headline, a caption and the charts it shows.',
  BulletChart: 'Actual against target for several rows, over qualitative ranges.',
  RadarChart: 'Several measures on spokes, to compare profiles at a glance.',
  PictogramChart: 'Quantities drawn as repeated icons, each standing for a fixed amount.',
  BubbleChart: 'Points placed by two measures and sized by a third.',
  PackedBubbleChart: 'Bubbles sized by value, packed, grouped or spread in a swarm.',
  SankeyChart: 'Flows between nodes, with band width showing the amount.',
  BumpChart: 'How ranks change across periods.',
  SunburstChart: 'A hierarchy as concentric rings.',
  BarRaceChart: 'Ranked bars that reorder as the periods play.',
  YouDrawItChart:
    'A line the reader finishes by drawing an estimate before the actual values are shown.',
};
