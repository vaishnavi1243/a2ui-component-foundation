// How a project uses the foundation and a theme exported from the playground. Nothing here imports the playground:
// the theme is a JSON file, ThemeProvider applies it, and the components are the installed package's own.
import 'a2ui-component-foundation/styles.css';
import {
  Alert,
  AlertTone,
  Appearance,
  Button,
  Card,
  ThemeProvider,
  parseThemeConfig,
  useTheme,
  type ThemeConfig,
} from 'a2ui-component-foundation';
import {
  A2uiSurface,
  buildFoundationCatalog,
  createProcessor,
  type CatalogueDocument,
} from 'a2ui-component-foundation/a2ui';
import { createRoot } from 'react-dom/client';
// The project's own catalogue document (in a real project: the one its catalogue service published).
import document from './catalogue.json';
// A theme exported from the playground ("Download" or "Copy JSON"). It is data: edit it, or re-export a new one.
import exported from './acme.theme.json';

const parsed = parseThemeConfig(exported);
if (!parsed.ok) throw new Error(`the theme file is not valid: ${parsed.errors.join('; ')}`);
// Extend the exported theme without touching the foundation: one token of the project's own, one more component rule.
const theme: ThemeConfig = {
  ...parsed.config,
  tokens: { ...parsed.config.tokens, '--project-banner': '#fef3c7' },
  components: { ...parsed.config.components, Card: { padding: '1.25rem' } },
};

const catalog = buildFoundationCatalog(document as CatalogueDocument);
const processor = createProcessor(catalog);
processor.processMessages([
  {
    version: '1.0',
    createSurface: {
      surfaceId: 'demo',
      catalogId: catalog.id,
      sendDataModel: false,
      dataModel: {},
      components: [
        { id: 'root', component: 'Column', children: ['kpi', 'chart'] },
        {
          id: 'kpi',
          component: 'KpiCard',
          title: 'Revenue',
          subtitle: 'Last 6 months, INR million',
          highlights: [{ label: 'Total', value: '84.700' }],
          delta: { label: 'vs previous period', value: '+6.2%', direction: 'UP' },
        },
        {
          id: 'chart',
          component: 'LineChart',
          title: 'Revenue by month',
          unit: 'INR million',
          categories: ['Jan', 'Feb', 'Mar'],
          series: [{ name: 'North', points: ['4', '4.5', '5'] }],
        },
      ],
    },
  },
] as never);
const surface = processor.model.surfacesMap.get('demo');

/** Runtime switching: appearance and accent are changed through the theme hook, with no reload and no new CSS. */
const Controls = () => {
  const { config, updateConfig } = useTheme();
  return (
    <div className="flex gap-2">
      {[Appearance.Light, Appearance.Dark, Appearance.System].map((appearance) => (
        <Button
          key={appearance}
          onClick={() => updateConfig({ appearance })}
          testId={`appearance-${appearance}`}
        >
          {appearance}
        </Button>
      ))}
      <Button onClick={() => updateConfig({ accent: '#0d9488' })} testId="accent-teal">
        Teal accent
      </Button>
      <span data-testid="appearance-now">{config.appearance}</span>
    </div>
  );
};

const host = globalThis.document.getElementById('root');
if (host === null) throw new Error('missing #root');
createRoot(host).render(
  <ThemeProvider defaultConfig={theme} scope="document">
    <Card>
      <Alert tone={AlertTone.Info}>Rendered from the installed package, themed by acme.theme.json.</Alert>
      <Controls />
      {surface ? <A2uiSurface surface={surface} /> : null}
    </Card>
  </ThemeProvider>,
);
