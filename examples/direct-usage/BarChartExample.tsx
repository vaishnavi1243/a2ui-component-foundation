// Using one component directly, with project-specific styles. In a project, import from 'a2ui-component-foundation'
// instead of the relative path, and import 'a2ui-component-foundation/styles.css' once at the entry point.
import {
  BarChartPart,
  ComponentType,
  ThemeProvider,
  parseThemeConfig,
  type BarChartComponent,
} from '../../src';

// Figures are exact decimal strings: the component only places and prints them.
export const revenueByUnit: BarChartComponent = {
  id: 'revenue-by-unit',
  type: ComponentType.BarChart,
  title: 'Revenue by unit',
  unit: 'INR million',
  bars: [
    { label: 'North', value: '12.5' },
    { label: 'South', value: '8.0' },
    { label: 'West', value: '10.2' },
  ],
};

// The project's own look: a teal accent, square corners, and rules for one chart type and for cards.
// parseThemeConfig validates the settings and fills in every default; ThemeProvider needs that complete config.
const parsed = parseThemeConfig({
  version: 1,
  accent: '#0d9488',
  radius: 'none',
  components: {
    BarChart: { height: '320px', gridVisible: 'false', color1: '#0d9488' },
    Card: { padding: '1.25rem' },
  },
});
if (!parsed.ok) throw new Error(`the theme is not valid: ${parsed.errors.join('; ')}`);
export const projectTheme = parsed.config;

export const BarChartExample = () => (
  <ThemeProvider config={projectTheme}>
    <BarChartPart part={revenueByUnit} testId="revenue-chart" />
  </ThemeProvider>
);
