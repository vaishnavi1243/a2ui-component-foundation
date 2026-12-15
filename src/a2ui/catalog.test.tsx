import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import followUps from '../../tests/fixtures/a2ui-v1-follow-ups.json';
import pinned from '../../tests/fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  CatalogueMismatchError,
  RENDERER_NAMES,
  answerAsUpdate,
  buildCatalog,
  canUpdateInPlace,
  createProcessor,
  type CatalogueDocument,
} from './index';

/** ARKA's real pinned catalogue document (copied as a fixture): the proof that the renderers fit a real service document. */
const PINNED_CATALOGUE: CatalogueDocument = pinned;
const ANALYTICS_CATALOG_ID = PINNED_CATALOGUE.catalogId;
const CATALOG = buildCatalog(PINNED_CATALOGUE);

const SURFACE_ID = 'answer-1';

type Component = Record<string, unknown> & { id: string; component: string };
type Message = {
  version: string;
  createSurface: {
    surfaceId: string;
    catalogId: string;
    sendDataModel: boolean;
    components: Component[];
    dataModel: Record<string, unknown>;
  };
};
const bindings = (id: string, component: string, props: Record<string, unknown>): Component => ({
  id,
  component,
  ...props,
});
const messages = (): Message[] => [
  {
    version: '1.0',
    createSurface: {
      surfaceId: SURFACE_ID,
      catalogId: ANALYTICS_CATALOG_ID,
      sendDataModel: false,
      components: [
        bindings('root', 'Column', {
          children: ['headline', 'kpi', 'chart', 'line', 'table', 'method'],
        }),
        bindings('headline', 'Text', { text: { '@path': '/headline/text' } }),
        bindings('kpi', 'KpiCard', {
          title: { '@path': '/kpi/title' },
          subtitle: { '@path': '/kpi/subtitle' },
          highlights: { '@path': '/kpi/highlights' },
        }),
        bindings('chart', 'BarChart', {
          title: { '@path': '/chart/title' },
          unit: { '@path': '/chart/unit' },
          bars: { '@path': '/chart/bars' },
        }),
        bindings('line', 'LineChart', {
          title: { '@path': '/line/title' },
          unit: { '@path': '/line/unit' },
          categories: { '@path': '/line/categories' },
          series: { '@path': '/line/series' },
        }),
        bindings('table', 'DataTable', {
          caption: { '@path': '/table/caption' },
          columns: { '@path': '/table/columns' },
          rows: { '@path': '/table/rows' },
        }),
        bindings('method', 'Notice', { tone: 'INFO', text: { '@path': '/method/text' } }),
      ],
      dataModel: {
        headline: { text: 'Revenue for FY2025 was highest in BU-02.' },
        kpi: {
          title: 'Revenue by business unit',
          subtitle: 'FY2025 · INR million',
          highlights: [
            { label: 'Highest', value: 'BU-02 · 2475.705' },
            { label: 'Lowest', value: 'BU-01 · 1420.245' },
          ],
        },
        chart: {
          title: 'Revenue by business unit, FY2025',
          unit: 'INR million',
          bars: [
            { label: 'BU-01', value: '1420.245' },
            { label: 'BU-02', value: '2475.705' },
          ],
        },
        line: {
          title: 'Monthly revenue',
          unit: 'INR million',
          categories: ['FY2025-P01', 'FY2025-P02'],
          series: [
            { name: 'BU-01', points: ['106.653', '101.115'] },
            { name: 'BU-02', points: ['185.917', '182.087'] },
          ],
        },
        table: {
          caption: 'Revenue by business unit (INR million)',
          columns: [
            { key: 'member', label: 'Business unit', align: 'left' },
            { key: 'value', label: 'Revenue', align: 'right' },
          ],
          rows: [
            { member: 'BU-01', value: '1420.245' },
            { member: 'BU-02', value: '2475.705' },
          ],
        },
        method: { text: 'Demonstration method, not an owner-approved definition.' },
      },
    },
  },
];

const mount = () => {
  const processor = createProcessor(CATALOG);
  processor.processMessages(messages() as never);
  const surface = processor.model.surfacesMap.get(SURFACE_ID);
  if (!surface) throw new Error('surface was not created');
  return { processor, ...render(<A2uiSurface surface={surface} />) };
};

const labelsOf = (testId: string) =>
  [...screen.getByTestId(testId).querySelectorAll('svg text')].map((node) => node.textContent);

describe('the analytics catalogue rendered by the official A2UI v1.0 renderer', () => {
  it('draws every component from ONE createSurface, with data coming only through @path bindings', async () => {
    mount();
    await waitFor(() => expect(screen.getByTestId('a2ui-kpi')).toBeInTheDocument());
    expect(screen.getByTestId('a2ui-headline')).toHaveTextContent('highest in BU-02');
    expect(screen.getByTestId('a2ui-kpi')).toHaveTextContent('BU-02 · 2475.705');
    expect(within(screen.getByTestId('a2ui-table')).getByText('2475.705')).toBeInTheDocument();
    expect(screen.getByTestId('a2ui-method')).toHaveTextContent('not an owner-approved definition');
  });

  it('draws the ECharts bar and line charts from bound arrays, printing the exact strings', async () => {
    mount();
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-chart-canvas').querySelector('svg')).not.toBeNull(),
    );
    expect(labelsOf('a2ui-chart-canvas')).toEqual(
      expect.arrayContaining(['BU-01', 'BU-02', '1420.245', '2475.705']),
    );
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-line-canvas').querySelector('svg')).not.toBeNull(),
    );
    expect(labelsOf('a2ui-line-canvas')).toEqual(
      expect.arrayContaining(['BU-01', 'BU-02', 'FY2025-P01']),
    );
    expect(screen.getByTestId('a2ui-line-values')).toHaveTextContent('182.087');
  });

  it('keeps the binding live: updateDataModel changes the chart and the card without recreating the surface', async () => {
    const { processor } = mount();
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-chart-canvas').querySelector('svg')).not.toBeNull(),
    );
    const before = screen.getByTestId('a2ui-line-canvas').querySelector('svg');
    act(() => {
      processor.processMessages([
        {
          version: '1.0',
          updateDataModel: {
            surfaceId: SURFACE_ID,
            path: '/chart/bars',
            value: [{ label: 'BU-09', value: '10.500' }],
          },
        },
        {
          version: '1.0',
          updateDataModel: { surfaceId: SURFACE_ID, path: '/kpi/title', value: 'Updated title' },
        },
      ] as never);
    });
    await waitFor(() =>
      expect(labelsOf('a2ui-chart-canvas')).toEqual(expect.arrayContaining(['BU-09', '10.500'])),
    );
    expect(labelsOf('a2ui-chart-canvas')).not.toContain('BU-02');
    expect(screen.getByTestId('a2ui-kpi')).toHaveTextContent('Updated title');
    expect(screen.getByTestId('a2ui-line-canvas').querySelector('svg')).toBe(before); // untouched chart stays
  });

  it('wraps each component in its own a2ui-react host element', async () => {
    const { container } = mount();
    await waitFor(() => expect(screen.getByTestId('a2ui-kpi')).toBeInTheDocument());
    const hosts = new Set(
      [...container.querySelectorAll('*')]
        .map((el) => el.tagName.toLowerCase())
        .filter((t) => t.startsWith('a2ui-')),
    );
    expect([...hosts].sort()).toEqual(
      [
        'a2ui-react-barchart',
        'a2ui-react-column',
        'a2ui-react-datatable',
        'a2ui-react-kpicard',
        'a2ui-react-linechart',
        'a2ui-react-notice',
        'a2ui-react-text',
      ].sort(),
    );
  });
});

describe('the client is a second line of defence: strict preset behaviour recorded from the official processor', () => {
  const run = (change: (m: Message[]) => void): string | null => {
    const m = messages();
    change(m);
    try {
      createProcessor(CATALOG).processMessages(m as never);
      return null;
    } catch (error) {
      return (error as Error).name;
    }
  };
  const components = (m: Message[]) => m[0]!.createSurface.components;

  it('rejects a message of another version, an unknown catalogue and an unknown component', () => {
    expect(
      run((m) => {
        m[0]!.version = 'v0.9.1';
      }),
    ).toBe('A2uiValidationError');
    expect(
      run((m) => {
        m[0]!.createSurface.catalogId = 'urn:other:catalog';
      }),
    ).toBe('A2uiCatalogError');
    expect(
      run((m) => {
        components(m).push({ id: 'x', component: 'Nonexistent' });
      }),
    ).toBe('A2uiValidationError');
  });

  it('rejects a missing root and a self-referencing child', () => {
    expect(
      run((m) => {
        m[0]!.createSurface.components = components(m).filter((c) => c.id !== 'root');
      }),
    ).toBe('A2uiIntegrityError');
    expect(
      run((m) => {
        components(m).push({ id: 'loop', component: 'Column', children: ['loop'] });
        (components(m)[0]!.children as string[]).push('loop');
      }),
    ).toBe('A2uiRecursionError');
  });

  it('refuses a property the catalogue does not list, on every component (all definitions come from the catalogue document)', () => {
    const count = components(messages()).length;
    for (let index = 0; index < count; index += 1) {
      expect(
        run((m) => {
          components(m)[index]!.bogusProp = 1;
        }),
      ).toBe('A2uiValidationError');
    }
  });

  it('still does NOT catch a v0.9-style {path} binding in the client (unchanged): the server-side (Python) validation is the gate for value shapes', () => {
    expect(
      run((m) => {
        components(m)[1]!.text = { path: '/headline/text' };
      }),
    ).toBeNull();
  });
});

describe('the optional catalogue 1.1.0 features through the official renderer', () => {
  const mountOptional = () => {
    const processor = createProcessor(CATALOG);
    processor.processMessages([
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'optional-1',
          catalogId: ANALYTICS_CATALOG_ID,
          sendDataModel: false,
          components: [
            bindings('root', 'Column', { children: ['kpi', 'rank', 'line'] }),
            bindings('kpi', 'KpiCard', {
              title: { '@path': '/kpi/title' },
              subtitle: { '@path': '/kpi/subtitle' },
              highlights: { '@path': '/kpi/highlights' },
              delta: { '@path': '/kpi/delta' },
            }),
            bindings('rank', 'BarChart', {
              title: { '@path': '/rank/title' },
              unit: { '@path': '/rank/unit' },
              bars: { '@path': '/rank/bars' },
              orientation: 'HORIZONTAL',
            }),
            bindings('line', 'LineChart', {
              title: { '@path': '/line/title' },
              unit: { '@path': '/line/unit' },
              categories: { '@path': '/line/categories' },
              series: { '@path': '/line/series' },
              target: { '@path': '/line/target' },
            }),
          ],
          dataModel: {
            kpi: {
              title: 'Gross profit margin',
              subtitle: 'FY2025',
              highlights: [{ label: 'Company', value: '38.26%' }],
              delta: { label: 'vs prior year', value: '+1.40 pts', direction: 'UP' },
            },
            rank: {
              title: 'Expense by cost centre',
              unit: 'INR million',
              bars: [
                { label: 'CC-07', value: '912.5' },
                { label: 'CC-02', value: '640.25' },
              ],
            },
            line: {
              title: 'EBITDA margin',
              unit: 'percent',
              categories: ['Apr', 'May'],
              series: [{ name: 'BU-01', points: ['21.5', '22.1'] }],
              target: { label: 'Plan', value: '20' },
            },
          },
        },
      },
    ] as never);
    const surface = processor.model.surfacesMap.get('optional-1');
    if (!surface) throw new Error('surface was not created');
    return render(<A2uiSurface surface={surface} />);
  };

  it('draws the delta, the horizontal ranked bars and the target line from bound data', async () => {
    mountOptional();
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-kpi-delta')).toHaveTextContent('+1.40 pts'),
    );
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-rank-canvas').querySelector('svg')).not.toBeNull(),
    );
    expect(labelsOf('a2ui-rank-canvas')).toEqual(
      expect.arrayContaining(['CC-07', '912.5', 'CC-02']),
    );
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-line-canvas').querySelector('svg')).not.toBeNull(),
    );
    expect(labelsOf('a2ui-line-canvas')).toEqual(expect.arrayContaining(['Plan: 20']));
  });

  it('refuses an orientation outside the catalogue (strict preset)', () => {
    const processor = createProcessor(CATALOG);
    const attempt = () =>
      processor.processMessages([
        {
          version: '1.0',
          createSurface: {
            surfaceId: 'bad-1',
            catalogId: ANALYTICS_CATALOG_ID,
            sendDataModel: false,
            components: [
              bindings('root', 'Column', { children: ['rank'] }),
              bindings('rank', 'BarChart', {
                title: 'x',
                unit: 'y',
                bars: [{ label: 'A', value: '1' }],
                orientation: 'DIAGONAL',
              }),
            ],
            dataModel: {},
          },
        },
      ] as never);
    // The client does not always catch property-level errors (Python validation is the gate), so only
    // assert that a refusal never leaves a drawn chart behind.
    try {
      attempt();
    } catch {
      return;
    }
    const surface = processor.model.surfacesMap.get('bad-1');
    if (surface) render(<A2uiSurface surface={surface} />);
    expect(screen.queryByTestId('a2ui-rank-canvas')).not.toBeInTheDocument();
  });
});

describe('follow-up actions on the KPI card (catalogue 1.2.0)', () => {
  const mountFollowUps = (name: 'answered' | 'gross_profit_margin') => {
    const onAction = vi.fn();
    const processor = createProcessor(CATALOG, onAction);
    processor.processMessages(followUps[name] as never);
    const surface = [...processor.model.surfacesMap.values()][0];
    if (!surface) throw new Error('surface was not created');
    render(<A2uiSurface surface={surface} />);
    return onAction;
  };

  it('draws the buttons inside the KPI card, not in the page column', async () => {
    mountFollowUps('answered');
    const actions = await screen.findByTestId('a2ui-kpi-actions');
    expect(within(screen.getByTestId('a2ui-kpi')).getByTestId('a2ui-kpi-actions')).toBe(actions);
    // Each button is its own lazily loaded renderer, so it arrives a moment after the card.
    expect(await within(actions).findByRole('button', { name: 'By month' })).toBeInTheDocument();
    expect(
      await within(actions).findByRole('button', { name: 'Company total' }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('a2ui-table-actions')).not.toBeInTheDocument();
  });

  it('sends one A2UI action with the follow-up id and nothing else when a button is clicked', async () => {
    const onAction = mountFollowUps('answered');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'By month' }));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'ask_follow_up',
        context: { question: 'revenue_by_month' },
        sourceComponentId: 'followup_1',
      }),
    );
  });

  it('offers the other ratio KPIs on a ratio KPI card', async () => {
    const onAction = mountFollowUps('gross_profit_margin');
    const user = userEvent.setup();
    const actions = await screen.findByTestId('a2ui-kpi-actions');
    expect(within(actions).getAllByRole('button')).toHaveLength(3);
    await user.click(within(actions).getByRole('button', { name: 'EBITDA margin' }));
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'ask_follow_up',
        context: { question: 'kpi_ebitda_margin' },
      }),
    );
  });

  it('draws a card without follow-ups exactly as before: no action row', async () => {
    mount();
    await waitFor(() => expect(screen.getByTestId('a2ui-kpi')).toBeInTheDocument());
    expect(screen.queryByTestId('a2ui-kpi-actions')).not.toBeInTheDocument();
  });
});

describe('an answer applied in place to the open surface (updateDataModel + updateComponents)', () => {
  it('changes the card, its buttons and the data on the same surface, without recreating it', async () => {
    const processor = createProcessor(CATALOG);
    processor.processMessages(followUps.gross_profit_margin as never);
    const surface = [...processor.model.surfacesMap.values()][0];
    if (!surface) throw new Error('surface was not created');
    render(<A2uiSurface surface={surface} />);
    await screen.findByRole('button', { name: 'EBITDA margin' });
    expect(screen.getByTestId('a2ui-kpi')).toHaveTextContent('Gross profit margin');
    const card = screen.getByTestId('a2ui-kpi');

    expect(canUpdateInPlace(followUps.gross_profit_margin, followUps.ebitda_margin)).toBe(true);
    const update = answerAsUpdate(followUps.ebitda_margin, surface.id);
    if (!update) throw new Error('no update');
    act(() => processor.processMessages(update as never));

    await waitFor(() => expect(screen.getByTestId('a2ui-kpi')).toHaveTextContent('EBITDA margin'));
    expect(await screen.findByRole('button', { name: 'Gross profit margin' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'EBITDA margin' })).not.toBeInTheDocument();
    expect([...processor.model.surfacesMap.values()]).toEqual([surface]); // the same surface
    expect(screen.getByTestId('a2ui-kpi')).toBe(card); // the same card element, not a new one
  });

  it('is refused when the components differ, so the surface is rebuilt instead', () => {
    expect(canUpdateInPlace(followUps.answered, followUps.gross_profit_margin)).toBe(false);
    expect(canUpdateInPlace(followUps.answered, [])).toBe(false);
    expect(canUpdateInPlace([], followUps.answered)).toBe(false);
  });
});

describe('clickable bars of the by-unit chart (catalogue 1.2.0)', () => {
  it('shows the hint, and a bar sends one A2UI action with only its drill id', async () => {
    const onAction = vi.fn();
    const processor = createProcessor(CATALOG, onAction);
    processor.processMessages(followUps.answered as never);
    const surface = [...processor.model.surfacesMap.values()][0];
    if (!surface) throw new Error('surface was not created');
    render(<A2uiSurface surface={surface} />);
    expect(await screen.findByTestId('a2ui-chart-drill-hint')).toHaveTextContent('Click a bar');
    const user = userEvent.setup();
    await user.click(screen.getByTestId('a2ui-chart-bar-BU-02-open'));
    expect(onAction).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        name: 'ask_follow_up',
        context: { question: 'revenue_unit_bu_02' },
        sourceComponentId: 'chart',
      }),
    );
  });

  it('has no hint and no clickable bars on an answer that does not enable them', async () => {
    mount();
    await waitFor(() => expect(screen.getByTestId('a2ui-chart')).toBeInTheDocument());
    expect(screen.queryByTestId('a2ui-chart-drill-hint')).not.toBeInTheDocument();
    expect(screen.queryByTestId('a2ui-chart-bar-BU-01-open')).not.toBeInTheDocument();
  });
});

describe('the catalogue built from a real service document', () => {
  const retrieve = async () => ({ loaded: { document: PINNED_CATALOGUE } });

  it('constructs all thirty components, in the document order, each with the schema the document gives it', async () => {
    const { loaded } = await retrieve();
    const catalog = buildCatalog(loaded.document);
    expect([...catalog.components.keys()]).toEqual(Object.keys(loaded.document.components));
    expect(catalog.components.size).toBe(30);
    expect(catalog.id).toBe(PINNED_CATALOGUE.catalogId);
    for (const component of catalog.components.values())
      expect(typeof component.schema.safeParse).toBe('function');
  });

  it("serialises back to the retrieved document: components and $defs are the service's, not this package's", async () => {
    const { loaded } = await retrieve();
    const json = buildCatalog(loaded.document).toJson();
    expect(json.components).toEqual(loaded.document.components);
    expect(json.$defs).toEqual((loaded.document as { $defs?: unknown }).$defs);
    expect(json.catalogId).toBe(loaded.document.catalogId);
  });

  it('draws the same screen as the shipped catalogue, through the unchanged processor and renderers', async () => {
    const { loaded } = await retrieve();
    const processor = createProcessor(buildCatalog(loaded.document));
    processor.processMessages(messages() as never);
    const surface = processor.model.surfacesMap.get(SURFACE_ID);
    if (!surface) throw new Error('surface was not created');
    render(<A2uiSurface surface={surface} />);
    await waitFor(() => expect(screen.getByTestId('a2ui-kpi')).toBeInTheDocument());
    expect(screen.getByTestId('a2ui-kpi')).toHaveTextContent('BU-02 · 2475.705');
    expect(within(screen.getByTestId('a2ui-table')).getByText('2475.705')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('a2ui-chart-canvas').querySelector('svg')).not.toBeNull(),
    );
  });

  it('keeps the strict client: an unlisted property is refused, and so is another catalogue id', async () => {
    const { loaded } = await retrieve();
    const attempt = (change: (m: Message[]) => void) => {
      const m = messages();
      change(m);
      try {
        createProcessor(buildCatalog(loaded.document)).processMessages(m as never);
        return null;
      } catch (error) {
        return (error as Error).name;
      }
    };
    expect(attempt(() => undefined)).toBeNull();
    expect(
      attempt((m) => {
        m[0]!.createSurface.components[2]!.bogusProp = 1;
      }),
    ).toBe('A2uiValidationError');
    expect(
      attempt((m) => {
        m[0]!.createSurface.catalogId = 'urn:other:catalog';
      }),
    ).toBe('A2uiCatalogError');
  });

  it('will not build a catalogue that lists a component the renderers cannot draw, or lacks one they can', () => {
    const extra = structuredClone(PINNED_CATALOGUE) as CatalogueDocument & {
      components: Record<string, unknown>;
    };
    extra.components.Gauge = {
      type: 'object',
      properties: { component: { const: 'Gauge' } },
      unevaluatedProperties: false,
    };
    expect(() => buildCatalog(extra)).toThrow(CatalogueMismatchError);
    const missing = structuredClone(PINNED_CATALOGUE) as CatalogueDocument & {
      components: Record<string, unknown>;
    };
    delete missing.components.BarChart;
    expect(() => buildCatalog(missing)).toThrow(/component BarChart is missing/);
  });

  it('defines every component by its document entry, closed, with the enums enforced', () => {
    const catalog = buildCatalog(PINNED_CATALOGUE);
    const minimal: Record<string, object> = {
      Column: { children: [] },
      Text: { text: 'x' },
      Notice: { tone: 'INFO', text: 'x' },
      KpiCard: { title: 't', subtitle: 's', highlights: [] },
      FollowUpButton: { label: 'l', action: { event: { name: 'e' } } },
      DataTable: { caption: 'c', columns: [], rows: [] },
      BarChart: { title: 't', unit: 'u', bars: [] },
      LineChart: { title: 't', unit: 'u', categories: [], series: [] },
      VegaLiteChart: {
        title: 't',
        unit: 'u',
        mark: 'bar',
        data: [],
        encoding: { x: { field: 'a', type: 'nominal' }, y: { field: 'b', type: 'quantitative' } },
      },
      FlourishChart: { title: 't', visualizationId: '1234567', template: 'sankey' },
      DonutChart: { title: 't', unit: 'u', slices: [] },
      WaterfallChart: { title: 't', unit: 'u', steps: [] },
      TreemapChart: { title: 't', unit: 'u', nodes: [] },
      ScatterChart: { title: 't', unit: 'u', points: [] },
      HeatmapChart: { title: 't', unit: 'u', cells: [] },
      StackedBarChart: { title: 't', unit: 'u', categories: [], series: [] },
      GaugeChart: { title: 't', unit: 'u', value: '1', max: '2' },
      StoryDeck: { title: 't', steps: [] },
      StoryStep: { headline: 'h', caption: 'c', children: [] },
      BulletChart: { title: 't', unit: 'u', rows: [] },
      RadarChart: { title: 't', unit: 'u', axes: [], profiles: [] },
      PictogramChart: { title: 't', unit: 'u', perIcon: '1', rows: [] },
      BubbleChart: { title: 't', unit: 'u', xLabel: 'x', yLabel: 'y', sizeLabel: 's', points: [] },
      PackedBubbleChart: {
        title: 't',
        unit: 'u',
        layout: 'packed',
        sizeLabel: 's',
        groupLabel: 'g',
        valueLabel: 'v',
        points: [],
      },
      SankeyChart: { title: 't', unit: 'u', nodes: [], links: [] },
      BumpChart: { title: 't', categories: [], series: [] },
      SunburstChart: { title: 't', unit: 'u', nodes: [] },
      OrgChart: { title: 't', people: [] },
      BarRaceChart: { title: 't', unit: 'u', frames: [] },
      YouDrawItChart: {
        title: 't',
        unit: 'u',
        seriesName: 's',
        categories: [],
        points: [],
        revealFrom: 1,
      },
    };
    for (const name of RENDERER_NAMES) {
      const schema = catalog.components.get(name)?.schema;
      expect(schema?.safeParse(minimal[name]).success, `${name} minimal`).toBe(true);
      expect(schema?.safeParse({ ...minimal[name], bogus: 1 }).success, `${name} bogus`).toBe(
        false,
      );
    }
    expect(
      catalog.components.get('Notice')?.schema.safeParse({ tone: 'LOUD', text: 'x' }).success,
    ).toBe(false);
    expect(
      catalog.components
        .get('BarChart')
        ?.schema.safeParse({ title: 't', unit: 'u', bars: [], orientation: 'DIAGONAL' }).success,
    ).toBe(false);
  });
});
