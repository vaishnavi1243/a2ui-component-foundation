/**
 * The theme configuration: one plain, serialisable object that says how the foundation looks (colour, appearance,
 * radius, scale, type, and per-component styling). It is the contract between the playground that edits a theme,
 * the file that exports it and the application that applies it, so its shape is versioned and validated.
 */
export const THEME_SCHEMA_VERSION = 1;

export enum Appearance {
  Light = 'light',
  Dark = 'dark',
  System = 'system',
}

export enum RadiusStep {
  None = 'none',
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
  Full = 'full',
}

export enum PanelBackground {
  Solid = 'solid',
  Translucent = 'translucent',
}

export enum FontFamilyKey {
  Sans = 'sans',
  Serif = 'serif',
  Mono = 'mono',
}

export enum HeadingScale {
  Compact = 'compact',
  Default = 'default',
  Large = 'large',
}

export enum BodyWeight {
  Regular = 'regular',
  Medium = 'medium',
}

export enum HeadingWeight {
  Medium = 'medium',
  Semibold = 'semibold',
  Bold = 'bold',
}

export enum LineHeightStep {
  Tight = 'tight',
  Normal = 'normal',
  Relaxed = 'relaxed',
}

/** The colours a theme can set by role. The rest (hover tints, foregrounds, chart colours) are derived from these. */
export enum ColorRole {
  Background = 'background',
  Surface = 'surface',
  Text = 'text',
  TextSecondary = 'textSecondary',
  Border = 'border',
  Success = 'success',
  Warning = 'warning',
  Error = 'error',
  Info = 'info',
}

export const SCALING_STEPS = [90, 95, 100, 105, 110] as const;
export type ScalingStep = (typeof SCALING_STEPS)[number];

export const BASE_FONT_SIZES = [13, 14, 15, 16] as const;
export type BaseFontSize = (typeof BASE_FONT_SIZES)[number];

/** Per-role colour overrides for one appearance; a missing role is derived from the accent and neutral. */
export type ColorOverrides = Partial<Record<ColorRole, string>>;

export interface TypographyConfig {
  fontFamily: FontFamilyKey;
  baseSize: BaseFontSize;
  headingScale: HeadingScale;
  bodyWeight: BodyWeight;
  headingWeight: HeadingWeight;
  lineHeight: LineHeightStep;
}

/** The values of one component's style properties, by property key (see `COMPONENT_STYLE_SCHEMA`). */
export type ComponentStyleValues = Record<string, string>;

export interface ThemeConfig {
  version: typeof THEME_SCHEMA_VERSION;
  /** A label for saved and exported themes. */
  name: string;
  appearance: Appearance;
  /** The accent (brand) colour, `#rrggbb`. */
  accent: string;
  /** The neutral (grey) tint, `#rrggbb`: its hue tints backgrounds, borders and text. */
  neutral: string;
  colors: { light: ColorOverrides; dark: ColorOverrides };
  radius: RadiusStep;
  scaling: ScalingStep;
  panelBackground: PanelBackground;
  typography: TypographyConfig;
  /** Raw design-token overrides (`--token: value`), applied last; the way to extend a theme beyond this schema. */
  tokens: Record<string, string>;
  /** Component-specific styling, by component key (`KpiCard`, `DataTable`, `Button`, `Chart` ...). */
  components: Record<string, ComponentStyleValues>;
}

export const DEFAULT_TYPOGRAPHY: TypographyConfig = {
  fontFamily: FontFamilyKey.Sans,
  baseSize: 14,
  headingScale: HeadingScale.Default,
  bodyWeight: BodyWeight.Regular,
  headingWeight: HeadingWeight.Semibold,
  lineHeight: LineHeightStep.Normal,
};

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  version: THEME_SCHEMA_VERSION,
  name: 'Default',
  appearance: Appearance.Light,
  accent: '#2563eb',
  neutral: '#64748b',
  colors: { light: {}, dark: {} },
  radius: RadiusStep.Medium,
  scaling: 100,
  panelBackground: PanelBackground.Solid,
  typography: DEFAULT_TYPOGRAPHY,
  tokens: {},
  components: {},
};

/** How a component style property is edited and validated. */
export enum StyleKind {
  Length = 'length',
  Color = 'color',
  Number = 'number',
  Select = 'select',
  Toggle = 'toggle',
}

export interface StyleOption {
  value: string;
  label: string;
  /** What the CSS variable receives, when it differs from the stored value (a density names a padding). */
  css?: string;
}

export interface ComponentStyleProp {
  key: string;
  label: string;
  kind: StyleKind;
  /** Select options. */
  options?: readonly StyleOption[];
  /** Number range (and the unit appended in CSS). */
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** What the component does without an override, shown as the control's hint. */
  hint?: string;
}

const LENGTH_HINT_REM = '1rem';

const CHART_COLOURS: readonly ComponentStyleProp[] = Array.from({ length: 6 }, (_, index) => ({
  key: `color${index + 1}`,
  label: `Series colour ${index + 1}`,
  kind: StyleKind.Color,
}));

const CHART_SHARED: readonly ComponentStyleProp[] = [
  { key: 'height', label: 'Height', kind: StyleKind.Length, hint: '16rem' },
  { key: 'maxWidth', label: 'Maximum width', kind: StyleKind.Length, hint: 'none' },
  { key: 'background', label: 'Background', kind: StyleKind.Color },
  { key: 'gridVisible', label: 'Grid lines', kind: StyleKind.Toggle },
  {
    key: 'legendPosition',
    label: 'Legend position',
    kind: StyleKind.Select,
    options: [
      { value: 'top', label: 'Top' },
      { value: 'bottom', label: 'Bottom' },
      { value: 'left', label: 'Left' },
      { value: 'right', label: 'Right' },
      { value: 'hidden', label: 'Hidden' },
    ],
  },
  {
    key: 'labelSize',
    label: 'Label size',
    kind: StyleKind.Number,
    min: 9,
    max: 18,
    step: 1,
    unit: 'px',
  },
  { key: 'tooltipBackground', label: 'Tooltip background', kind: StyleKind.Color },
  { key: 'tooltipText', label: 'Tooltip text', kind: StyleKind.Color },
  { key: 'tooltipBorder', label: 'Tooltip border', kind: StyleKind.Color },
  ...CHART_COLOURS,
];

const CHART_COMPONENTS: ReadonlySet<string> = new Set([
  'BarChart',
  'LineChart',
  'DonutChart',
  'WaterfallChart',
  'TreemapChart',
  'ScatterChart',
  'HeatmapChart',
  'StackedBarChart',
  'GaugeChart',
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
]);

/** Extra properties only some chart types support (bar spacing, line thickness). */
const CHART_EXTRAS: Readonly<Record<string, readonly ComponentStyleProp[]>> = {
  BarChart: [
    {
      key: 'barWidth',
      label: 'Bar width',
      kind: StyleKind.Number,
      min: 20,
      max: 95,
      step: 5,
      unit: '%',
    },
  ],
  StackedBarChart: [
    {
      key: 'barWidth',
      label: 'Bar width',
      kind: StyleKind.Number,
      min: 20,
      max: 95,
      step: 5,
      unit: '%',
    },
  ],
  LineChart: [
    {
      key: 'lineWidth',
      label: 'Line thickness',
      kind: StyleKind.Number,
      min: 1,
      max: 6,
      step: 1,
      unit: 'px',
    },
    {
      key: 'symbolSize',
      label: 'Point size',
      kind: StyleKind.Number,
      min: 0,
      max: 14,
      step: 1,
      unit: 'px',
    },
  ],
};

/** `Chart` (every chart) and one key per chart component: the shared chart properties plus that chart's own. */
const chartStyleSchemas = (): Record<string, readonly ComponentStyleProp[]> => {
  const schemas: Record<string, readonly ComponentStyleProp[]> = { Chart: CHART_SHARED };
  for (const name of CHART_COMPONENTS)
    schemas[name] = [...(CHART_EXTRAS[name] ?? []), ...CHART_SHARED];
  return schemas;
};

const FONT_WEIGHTS: readonly StyleOption[] = [
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '600', label: 'Semibold' },
  { value: '700', label: 'Bold' },
];

const SHADOWS: readonly StyleOption[] = [
  { value: 'none', label: 'None', css: 'none' },
  { value: 'small', label: 'Small', css: 'var(--shadow-sm-value)' },
  { value: 'medium', label: 'Medium', css: 'var(--shadow-md-value)' },
];

/**
 * The style properties each component genuinely supports. A component reads one CSS variable per property
 * (`--a2ui-<namespace>-<property>`) with a fallback to its normal look, so an override changes only that component
 * and removing it restores the default. Properties not listed here are not styleable: the playground shows only these.
 */
export const COMPONENT_STYLE_SCHEMA: Readonly<Record<string, readonly ComponentStyleProp[]>> = {
  KpiCard: [
    { key: 'maxWidth', label: 'Maximum width', kind: StyleKind.Length, hint: 'none' },
    { key: 'padding', label: 'Padding', kind: StyleKind.Length, hint: LENGTH_HINT_REM },
    { key: 'radius', label: 'Radius', kind: StyleKind.Length, hint: 'theme radius' },
    { key: 'background', label: 'Background', kind: StyleKind.Color },
    { key: 'borderColor', label: 'Border colour', kind: StyleKind.Color },
    { key: 'titleSize', label: 'Title size', kind: StyleKind.Length, hint: '1.125rem' },
    { key: 'labelSize', label: 'Label size', kind: StyleKind.Length, hint: '0.75rem' },
    { key: 'valueSize', label: 'Value size', kind: StyleKind.Length, hint: '0.875rem' },
    { key: 'deltaSize', label: 'Trend size', kind: StyleKind.Length, hint: '0.875rem' },
    { key: 'deltaColor', label: 'Trend colour', kind: StyleKind.Color },
  ],
  DataTable: [
    { key: 'fontSize', label: 'Font size', kind: StyleKind.Length, hint: '0.875rem' },
    { key: 'background', label: 'Background', kind: StyleKind.Color },
    { key: 'headerBackground', label: 'Header background', kind: StyleKind.Color },
    { key: 'headerColor', label: 'Header text', kind: StyleKind.Color },
    {
      key: 'density',
      label: 'Density',
      kind: StyleKind.Select,
      options: [
        { value: 'compact', label: 'Compact', css: '0.125rem' },
        { value: 'normal', label: 'Normal', css: '0.25rem' },
        { value: 'comfortable', label: 'Comfortable', css: '0.625rem' },
      ],
    },
    { key: 'cellPaddingX', label: 'Column gap', kind: StyleKind.Length, hint: LENGTH_HINT_REM },
    { key: 'dividerColor', label: 'Divider colour', kind: StyleKind.Color },
  ],
  Button: [
    { key: 'height', label: 'Height', kind: StyleKind.Length, hint: '2.25rem' },
    { key: 'paddingX', label: 'Horizontal padding', kind: StyleKind.Length, hint: LENGTH_HINT_REM },
    { key: 'radius', label: 'Radius', kind: StyleKind.Length, hint: 'theme radius' },
    { key: 'fontSize', label: 'Font size', kind: StyleKind.Length, hint: '0.875rem' },
    { key: 'fontWeight', label: 'Font weight', kind: StyleKind.Select, options: FONT_WEIGHTS },
  ],
  TextField: [
    { key: 'paddingY', label: 'Vertical padding', kind: StyleKind.Length, hint: '0.5rem' },
    { key: 'paddingX', label: 'Horizontal padding', kind: StyleKind.Length, hint: '0.75rem' },
    { key: 'radius', label: 'Radius', kind: StyleKind.Length, hint: 'theme radius' },
    { key: 'fontSize', label: 'Font size', kind: StyleKind.Length, hint: '0.875rem' },
    { key: 'borderColor', label: 'Border colour', kind: StyleKind.Color },
    { key: 'background', label: 'Background', kind: StyleKind.Color },
  ],
  Card: [
    { key: 'padding', label: 'Padding', kind: StyleKind.Length, hint: LENGTH_HINT_REM },
    { key: 'radius', label: 'Radius', kind: StyleKind.Length, hint: 'theme radius' },
    { key: 'background', label: 'Background', kind: StyleKind.Color },
    { key: 'borderColor', label: 'Border colour', kind: StyleKind.Color },
    { key: 'shadow', label: 'Shadow', kind: StyleKind.Select, options: SHADOWS },
  ],
  ...chartStyleSchemas(),
};

/** The CSS-variable namespace a style key uses, when it is not the kebab-cased key itself. */
const NAMESPACE_OVERRIDES: Readonly<Record<string, string>> = { TextField: 'input' };

const toKebab = (value: string): string =>
  value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** The namespace of a component's style variables: `KpiCard` becomes `kpi-card`. */
export const styleNamespace = (componentKey: string): string =>
  NAMESPACE_OVERRIDES[componentKey] ?? toKebab(componentKey);

/** The CSS variable a component property is written to and read from. */
export const componentStyleVar = (componentKey: string, propKey: string): string =>
  `--a2ui-${styleNamespace(componentKey)}-${toKebab(propKey)}`;

/** The components that read each style key's variables when the user selects them in the playground. */
/** The components that share another component's style properties (a follow-up button is a button). */
const STYLE_ALIASES: Readonly<Record<string, string>> = {
  FollowUpButton: 'Button',
  DateTimeInput: 'TextField',
};

/**
 * The style key whose properties apply to a component, or null when it has none (it still follows the global theme).
 * Every chart has its own key, so changing one chart type never changes another.
 */
export const styleKeyFor = (component: string): string | null => {
  const key = STYLE_ALIASES[component] ?? component;
  return key in COMPONENT_STYLE_SCHEMA && key !== 'Chart' ? key : null;
};
