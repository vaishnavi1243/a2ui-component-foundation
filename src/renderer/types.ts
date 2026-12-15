/** The closed component catalogue: nothing else is ever rendered. */
export enum ComponentType {
  Text = 'Text',
  Notice = 'Notice',
  KpiCard = 'KpiCard',
  DataTable = 'DataTable',
  BarChart = 'BarChart',
  LineChart = 'LineChart',
  VegaLiteChart = 'VegaLiteChart',
  FlourishChart = 'FlourishChart',
  ScatterChart = 'ScatterChart',
  HeatmapChart = 'HeatmapChart',
  StackedBarChart = 'StackedBarChart',
  GaugeChart = 'GaugeChart',
  DonutChart = 'DonutChart',
  WaterfallChart = 'WaterfallChart',
  TreemapChart = 'TreemapChart',
  StoryDeck = 'StoryDeck',
  StoryStep = 'StoryStep',
  BulletChart = 'BulletChart',
  RadarChart = 'RadarChart',
  PictogramChart = 'PictogramChart',
  BubbleChart = 'BubbleChart',
  PackedBubbleChart = 'PackedBubbleChart',
  SankeyChart = 'SankeyChart',
  BumpChart = 'BumpChart',
  SunburstChart = 'SunburstChart',
  BarRaceChart = 'BarRaceChart',
  YouDrawItChart = 'YouDrawItChart',
  OrgChart = 'OrgChart',
}

export enum NoticeTone {
  Info = 'INFO',
  Warning = 'WARNING',
  Error = 'ERROR',
}

export interface TextComponent {
  id: string;
  type: ComponentType.Text;
  text: string;
}

export interface NoticeComponent {
  id: string;
  type: ComponentType.Notice;
  tone: NoticeTone;
  text: string;
}

export interface KpiHighlight {
  label: string;
  value: string;
}

/** A change against a prior period, already worked out by Analytics: every part is a given string. */
export type DeltaDirection = 'UP' | 'DOWN' | 'FLAT';

export interface KpiDelta {
  /** What it is compared with, for example "vs prior month". */
  label: string;
  /** The change as Analytics produced it, for example "+4.2%". Printed as given. */
  value: string;
  direction: DeltaDirection;
}

export interface KpiCardComponent {
  id: string;
  type: ComponentType.KpiCard;
  title: string;
  subtitle: string;
  status: 'CALCULATED';
  highlights: KpiHighlight[];
  delta?: KpiDelta;
}

export interface TableColumn {
  key: string;
  label: string;
  align: 'left' | 'right';
}

/** An action on one row of a table: a button that names a next step the answer offers. */
export interface RowAction {
  id: string;
  label: string;
}

export interface DataTableComponent {
  id: string;
  type: ComponentType.DataTable;
  caption: string;
  columns: TableColumn[];
  rows: Array<Record<string, string>>;
  /** One entry per row (null for a row with no action); drawn only when the page handles actions. */
  rowActions?: Array<RowAction | null>;
}

export interface Bar {
  label: string;
  /** A next-step id sent when this bar is clicked; absent for a bar that does nothing. */
  drill?: string;
  /** An exact decimal string; used only to size the bar and printed as given. */
  value: string;
}

export type BarOrientation = 'VERTICAL' | 'HORIZONTAL';

export interface BarChartComponent {
  id: string;
  type: ComponentType.BarChart;
  title: string;
  unit: string;
  bars: Bar[];
  /** Draw order is the order of `bars` (the server sorts); the default is vertical. */
  orientation?: BarOrientation;
}

export interface LineSeries {
  name: string;
  /** Exact decimal strings, one per category; used only to place the line and printed as given. */
  points: string[];
}

/** A reference line (a target or budget) as Analytics produced it. */
export interface LineTarget {
  label: string;
  /** An exact decimal string; used only to place the line and printed as given. */
  value: string;
}

export interface LineChartComponent {
  id: string;
  type: ComponentType.LineChart;
  title: string;
  unit: string;
  categories: string[];
  series: LineSeries[];
  target?: LineTarget;
  /** One next-step id per category (null for a point that does nothing); drawn only when the page handles actions. */
  drills?: Array<string | null>;
}

/** The marks a Vega-Lite chart may use: a closed list, never a free string. */
export enum VegaLiteMark {
  Bar = 'bar',
  Line = 'line',
  Area = 'area',
  Point = 'point',
  Rect = 'rect',
}

/** How a field is read: names and categories are strings, quantities exact decimal strings. */
export enum VegaLiteFieldType {
  Nominal = 'nominal',
  Ordinal = 'ordinal',
  Quantitative = 'quantitative',
  Temporal = 'temporal',
}

/** One encoded channel: which field of the data rows it shows and how it is read. */
export interface VegaLiteField {
  field: string;
  type: VegaLiteFieldType;
  title?: string;
}

export interface VegaLiteEncoding {
  x: VegaLiteField;
  y: VegaLiteField;
  color?: VegaLiteField;
}

/**
 * An analytical chart drawn by Vega-Lite from a CLOSED description, never a free Vega-Lite document:
 * a mark from the list, the encoded fields and rows of strings. The renderer builds the Vega-Lite
 * specification itself, with the rows inline, so a surface can carry no URL, expression, transform
 * or script. Every figure is the exact decimal string the analytics operation produced.
 */
export interface VegaLiteChartComponent {
  id: string;
  type: ComponentType.VegaLiteChart;
  title: string;
  description?: string;
  unit: string;
  mark: VegaLiteMark;
  encoding: VegaLiteEncoding;
  /** Rows keyed by field name; every cell is a string. */
  data: Array<Record<string, string>>;
}

/** The Flourish templates that can be embedded: a closed list. */
export enum FlourishTemplate {
  Sankey = 'sankey',
}

/**
 * A PUBLISHED Flourish visualization embedded by its numeric id. The data lives in the published
 * visualization (the embed path takes none from the host application); the id is digits only, never a URL.
 */
export interface FlourishChartComponent {
  id: string;
  type: ComponentType.FlourishChart;
  title: string;
  description?: string;
  visualizationId: string;
  template: FlourishTemplate;
}

/** A point of a scatter chart; x and y are exact decimal strings, used only for placement. */
export interface ScatterPoint {
  /** Names the point when it is a member such as a business unit. */
  label?: string;
  x: string;
  y: string;
}

/**
 * A2UI v1.0 catalogue display components (contracts/registry/a2ui-analytics-catalog.v1.json). The
 * v1.0 catalogue layer builds these from the validated surface; the legacy surface (A2uiComponent
 * below) never carries them and its reader refuses them.
 */
export interface ScatterChartComponent {
  id: string;
  type: ComponentType.ScatterChart;
  title: string;
  unit: string;
  xLabel?: string;
  yLabel?: string;
  points: ScatterPoint[];
}

/** One coloured cell: row and column are labels, value an exact decimal string. */
export interface HeatmapCell {
  row: string;
  column: string;
  value: string;
}

export interface HeatmapChartComponent {
  id: string;
  type: ComponentType.HeatmapChart;
  title: string;
  unit: string;
  /** A missing row/column pair is an empty cell. */
  cells: HeatmapCell[];
}

export interface StackedBarChartComponent {
  id: string;
  type: ComponentType.StackedBarChart;
  title: string;
  unit: string;
  categories: string[];
  /** One series per stack segment; `points` are exact decimal strings, one per category. */
  series: LineSeries[];
  orientation?: BarOrientation;
}

export interface GaugeTarget {
  label: string;
  /** An exact decimal string; used only to place the marker and printed as given. */
  value: string;
}

export interface GaugeChartComponent {
  id: string;
  type: ComponentType.GaugeChart;
  title: string;
  unit: string;
  /** Exact decimal strings; numbers are made from them for geometry only. */
  value: string;
  /** Lower end of the range; zero when left out. */
  min?: string;
  max: string;
  target?: GaugeTarget;
}

/** One slice of a donut: value is an exact decimal string, used only to size the arc. */
export interface DonutSlice {
  label: string;
  value: string;
}

export interface DonutChartComponent {
  id: string;
  type: ComponentType.DonutChart;
  title: string;
  unit: string;
  slices: DonutSlice[];
}

/** A TOTAL step is a bar from zero (opening or closing); a CHANGE step moves the running level. */
export enum WaterfallStepKind {
  Total = 'TOTAL',
  Change = 'CHANGE',
}

/** One waterfall step: value is an exact decimal string, signed for a CHANGE, printed as given. */
export interface WaterfallStep {
  label: string;
  value: string;
  kind: WaterfallStepKind;
}

export interface WaterfallChartComponent {
  id: string;
  type: ComponentType.WaterfallChart;
  title: string;
  unit: string;
  steps: WaterfallStep[];
}

/** One treemap tile: value is an exact decimal string; group names an optional parent tile. */
export interface TreemapNode {
  label: string;
  value: string;
  group?: string;
}

export interface TreemapChartComponent {
  id: string;
  type: ComponentType.TreemapChart;
  title: string;
  unit: string;
  nodes: TreemapNode[];
}

/** How a story deck moves between its steps. */
export enum StoryMode {
  Click = 'CLICK',
  Scroll = 'SCROLL',
}

/** A free-text note on a story step: a label and its text, printed as given. */
export interface StoryNote {
  label: string;
  text: string;
}

/** One bullet row: actual and target are exact decimal strings; ranges are the band upper limits, ascending. */
export interface BulletRow {
  label: string;
  actual: string;
  target: string;
  ranges: string[];
}

export interface BulletChartComponent {
  id: string;
  type: ComponentType.BulletChart;
  title: string;
  unit: string;
  rows: BulletRow[];
}

/** One radar axis: its name and the exact decimal string at the rim. */
export interface RadarAxis {
  name: string;
  max: string;
}

/** One radar profile: one exact decimal string per axis, in axis order. */
export interface RadarProfile {
  name: string;
  values: string[];
}

export interface RadarChartComponent {
  id: string;
  type: ComponentType.RadarChart;
  title: string;
  unit: string;
  axes: RadarAxis[];
  profiles: RadarProfile[];
}

/** One pictogram row: `icons` icons are drawn, the last one filled by `partial` (an exact decimal string from 0 to 1). */
export interface PictogramRow {
  label: string;
  value: string;
  icons: number;
  partial: string;
}

export interface PictogramChartComponent {
  id: string;
  type: ComponentType.PictogramChart;
  title: string;
  unit: string;
  /** The amount one icon stands for, printed as given. */
  perIcon: string;
  rows: PictogramRow[];
}

/** One bubble: x, y and size are exact decimal strings; size only scales the mark. */
export interface BubblePoint {
  label: string;
  x: string;
  y: string;
  size: string;
}

export interface BubbleChartComponent {
  id: string;
  type: ComponentType.BubbleChart;
  title: string;
  unit: string;
  xLabel: string;
  yLabel: string;
  sizeLabel: string;
  points: BubblePoint[];
}

/** One item of a packed bubble chart; `size` and `value` are exact decimal strings, `group` a category name. */
export interface PackedBubblePoint {
  label: string;
  size: string;
  group: string;
  value: string;
}

/** How a packed bubble chart arranges its bubbles: one cluster, one cluster per group, or spread on a measure. */
export enum PackedBubbleLayout {
  Packed = 'packed',
  Grouped = 'grouped',
  Beeswarm = 'beeswarm',
}

export interface PackedBubbleChartComponent {
  id: string;
  type: ComponentType.PackedBubbleChart;
  title: string;
  unit: string;
  layout: PackedBubbleLayout;
  sizeLabel: string;
  groupLabel: string;
  valueLabel: string;
  points: PackedBubblePoint[];
}

export interface SankeyNode {
  id: string;
  label: string;
}

/** A flow from one node id to another; value is an exact decimal string, used only for the band width. */
export interface SankeyLink {
  source: string;
  target: string;
  value: string;
}

export interface SankeyChartComponent {
  id: string;
  type: ComponentType.SankeyChart;
  title: string;
  unit: string;
  nodes: SankeyNode[];
  links: SankeyLink[];
}

/** One bump series: the whole-number rank (1 is best) in each category. */
export interface BumpSeries {
  name: string;
  ranks: number[];
}

export interface BumpChartComponent {
  id: string;
  type: ComponentType.BumpChart;
  title: string;
  categories: string[];
  series: BumpSeries[];
}

/** One sunburst node of a flat list; a null parent marks a root. */
export interface SunburstNode {
  id: string;
  parent: string | null;
  label: string;
  value: string;
}

export interface SunburstChartComponent {
  id: string;
  type: ComponentType.SunburstChart;
  title: string;
  unit: string;
  nodes: SunburstNode[];
}

/** One person of a flat org list; a null parent marks the head of the organisation. */
export interface OrgPerson {
  id: string;
  parent: string | null;
  name: string;
  role: string;
}

export interface OrgChartComponent {
  id: string;
  type: ComponentType.OrgChart;
  title: string;
  people: OrgPerson[];
}

export interface BarRaceEntry {
  label: string;
  value: string;
}

export interface BarRaceFrame {
  period: string;
  entries: BarRaceEntry[];
}

export interface BarRaceChartComponent {
  id: string;
  type: ComponentType.BarRaceChart;
  title: string;
  unit: string;
  frames: BarRaceFrame[];
}

export interface YouDrawItChartComponent {
  id: string;
  type: ComponentType.YouDrawItChart;
  title: string;
  unit: string;
  seriesName: string;
  categories: string[];
  /** Exact decimal strings, one per category; those from `revealFrom` on stay hidden until the viewer reveals them. */
  points: string[];
  /** Index of the first hidden category. */
  revealFrom: number;
}
