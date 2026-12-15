/**
 * The component names that have React renderers here: one list, with no imports, so the update tool can
 * read it under plain Node. `catalog.tsx` checks its renderer table against this list when the module
 * loads (a renderer without a name here, or a name without a renderer, stops the app at start-up), and
 * `validateCatalogue` checks a catalogue document against it (a component without a renderer, or a
 * renderer the catalogue does not define, is refused). Add a component here, to the renderer table and to
 * the Catalog Service together.
 */
export const RENDERER_COMPONENT_NAMES: readonly string[] = [
  'Column',
  'Text',
  'Notice',
  'KpiCard',
  'FollowUpButton',
  'DataTable',
  'BarChart',
  'LineChart',
  'DonutChart',
  'WaterfallChart',
  'TreemapChart',
  'ScatterChart',
  'HeatmapChart',
  'StackedBarChart',
  'GaugeChart',
  'VegaLiteChart',
  'FlourishChart',
  'StoryDeck',
  'StoryStep',
  'BulletChart',
  'RadarChart',
  'PictogramChart',
  'BubbleChart',
  'SankeyChart',
  'BumpChart',
  'SunburstChart',
  'OrgChart',
  'BarRaceChart',
  'YouDrawItChart',
  'PackedBubbleChart',
];
