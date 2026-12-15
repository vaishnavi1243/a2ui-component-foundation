/**
 * One synthetic sample per A2UI component, as flat A2UI v1.0 components (the first is always `root`). All figures
 * are made up for demonstration; they come from no real operation. Used by the playground, the docs generator and
 * the tests that prove every sample fits the real catalogue schema.
 */

export enum SampleGroup {
  Official = 'Official A2UI',
  Basics = 'Basics',
  Charts = 'Charts',
  Advanced = 'Advanced',
  Stories = 'Stories',
}

export interface A2uiComponentJson {
  id: string;
  component: string;
  [prop: string]: unknown;
}

export interface Sample {
  /** The catalogue component this sample demonstrates (the root's `component`). */
  component: string;
  group: SampleGroup;
  title: string;
  components: A2uiComponentJson[];
  /**
   * For a drill-down sample: the surface the app answers with when a drill id is clicked, by drill id. In a real
   * deployment the agent chooses it; the playground uses this list to stand in for the agent.
   */
  drillDown?: Record<string, A2uiComponentJson[]>;
}

const root = (component: string, props: Record<string, unknown>): A2uiComponentJson => ({
  id: 'root',
  component,
  ...props,
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const UNIT = 'INR million';
const SYNTHETIC_UNITS = ['North', 'South', 'East', 'West'];

/**
 * A drill-down told as one business story (synthetic figures, INR million): Q2 revenue was 53.4 against a plan of
 * 56.5, a miss of 3.1. East alone missed by 4.4 (the other regions beat plan by 1.3 together); inside East the
 * Enterprise line missed by 3.4 of that; and within Enterprise it was May, when renewals slipped, that broke the quarter.
 */
const DRILL_EVENT = 'drill_revenue_miss';

const revenueMissByRegion: A2uiComponentJson[] = [
  root('BarChart', {
    title: 'Q2 revenue by region: 53.4 against a plan of 56.5, a miss of 3.1',
    unit: UNIT,
    drillEvent: DRILL_EVENT,
    drillHint:
      'East is 4.4 below its plan of 15.5 while the other regions beat theirs. Click East to see why.',
    bars: [
      { label: 'North', value: '18.4', drill: 'north' },
      { label: 'South', value: '14.3', drill: 'south' },
      { label: 'East', value: '11.1', drill: 'east' },
      { label: 'West', value: '9.6', drill: 'west' },
    ],
  }),
];

const revenueMissEastByProduct: A2uiComponentJson[] = [
  root('BarChart', {
    title: 'East, Q2 by product line: Enterprise accounts for 3.4 of the 4.4 East shortfall',
    unit: UNIT,
    drillEvent: DRILL_EVENT,
    drillHint: 'Mid-market and SMB were each 0.5 short. Click Enterprise to see when it slipped.',
    bars: [
      { label: 'Enterprise', value: '4.2', drill: 'east_enterprise' },
      { label: 'Mid-market', value: '4', drill: 'east_midmarket' },
      { label: 'SMB', value: '2.9', drill: 'east_smb' },
    ],
  }),
];

const revenueMissEastEnterpriseByMonth: A2uiComponentJson[] = [
  root('LineChart', {
    title: 'East Enterprise by month: May fell to 0.9 as renewals slipped to July',
    unit: UNIT,
    categories: ['Apr', 'May', 'Jun'],
    series: [{ name: 'Actual', points: ['2', '0.9', '1.3'] }],
    target: { label: 'Monthly plan', value: '2.5' },
  }),
];

/** A story told with bubbles: each step states one finding in a sentence, then shows the bubbles that prove it. */
const bubbleStory: A2uiComponentJson[] = [
  root('StoryDeck', {
    title: 'Where the revenue comes from (synthetic)',
    mode: 'CLICK',
    steps: ['b1', 'b2', 'b3'],
  }),
  {
    id: 'b1',
    component: 'StoryStep',
    headline: 'Four customers carry the book',
    caption: 'Every bubble is a customer, sized by revenue. Acme is the biggest by a clear margin.',
    notes: [{ label: 'Why it matters', text: 'One customer is more than a third of the total.' }],
    children: ['b1_chart'],
  },
  {
    id: 'b1_chart',
    component: 'PackedBubbleChart',
    title: 'Customers by revenue',
    unit: UNIT,
    layout: 'packed',
    sizeLabel: 'Revenue',
    groupLabel: 'Customer',
    valueLabel: 'Revenue',
    points: [
      { label: 'Acme', size: '8', group: 'Acme', value: '8' },
      { label: 'Bolt', size: '5', group: 'Bolt', value: '5' },
      { label: 'Crest', size: '6', group: 'Crest', value: '6' },
      { label: 'Dune', size: '3', group: 'Dune', value: '3' },
    ],
  },
  {
    id: 'b2',
    component: 'StoryStep',
    headline: 'The North is built on two customers',
    caption: 'The same bubbles, now grouped by region. Click a bubble to follow one customer.',
    notes: [
      { label: 'Why it matters', text: 'Losing either North customer removes most of the region.' },
    ],
    children: ['b2_chart'],
  },
  {
    id: 'b2_chart',
    component: 'PackedBubbleChart',
    title: 'Customers by region',
    unit: UNIT,
    layout: 'grouped',
    sizeLabel: 'Revenue',
    groupLabel: 'Region',
    valueLabel: 'Revenue',
    points: [
      { label: 'Acme', size: '8', group: 'North', value: '8' },
      { label: 'Bolt', size: '5', group: 'North', value: '5' },
      { label: 'Crest', size: '6', group: 'South', value: '6' },
      { label: 'Dune', size: '3', group: 'South', value: '3' },
    ],
  },
  {
    id: 'b3',
    component: 'StoryStep',
    headline: 'Ranked, the gap is plain',
    caption: 'The same figures as bars, so the order can be read exactly.',
    children: ['b3_chart'],
  },
  {
    id: 'b3_chart',
    component: 'BarChart',
    title: 'Revenue by customer',
    unit: UNIT,
    bars: [
      { label: 'Acme', value: '8' },
      { label: 'Crest', value: '6' },
      { label: 'Bolt', value: '5' },
      { label: 'Dune', value: '3' },
    ],
  },
];

const text = (id: string, value: string): A2uiComponentJson => ({
  id,
  component: 'Text',
  text: value,
});
const SAMPLE_IMAGE =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%235070dd'/%3E%3Cstop offset='1' stop-color='%23b6d634'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='160' height='160' fill='url(%23g)'/%3E%3C/svg%3E";

/** The Basic Catalog components that an analytics catalogue does not list (Column and Text are sampled below). */
const OFFICIAL_SAMPLES: readonly Sample[] = [
  {
    component: 'Row',
    group: SampleGroup.Official,
    title: 'Row',
    components: [
      root('Row', { children: ['a', 'b', 'c'], justify: 'spaceBetween', align: 'center' }),
      text('a', 'North'),
      text('b', 'South'),
      text('c', 'East'),
    ],
  },
  {
    component: 'List',
    group: SampleGroup.Official,
    title: 'List',
    components: [
      root('List', { children: ['i1', 'i2', 'i3'], direction: 'vertical' }),
      text('i1', 'First point'),
      text('i2', 'Second point'),
      text('i3', 'Third point'),
    ],
  },
  {
    component: 'Card',
    group: SampleGroup.Official,
    title: 'Card',
    components: [
      root('Card', { child: 'body' }),
      { id: 'body', component: 'Column', children: ['t1', 't2'] },
      text('t1', 'Quarterly review'),
      {
        id: 't2',
        component: 'Text',
        text: 'Revenue grew in every unit (synthetic).',
        variant: 'caption',
      },
    ],
  },
  {
    component: 'Tabs',
    group: SampleGroup.Official,
    title: 'Tabs',
    components: [
      root('Tabs', {
        tabs: [
          { title: 'Overview', child: 'overview' },
          { title: 'Details', child: 'details' },
        ],
      }),
      text('overview', 'Revenue by unit, last six months.'),
      text('details', 'North led every month; West trailed.'),
    ],
  },
  {
    component: 'Modal',
    group: SampleGroup.Official,
    title: 'Modal',
    components: [
      root('Modal', { trigger: 'open', content: 'body' }),
      {
        id: 'open',
        component: 'Button',
        child: 'open_label',
        variant: 'primary',
        action: { event: { name: 'open_details' } },
      },
      text('open_label', 'Show details'),
      text('body', 'The figures on this page are synthetic.'),
    ],
  },
  {
    component: 'Divider',
    group: SampleGroup.Official,
    title: 'Divider',
    components: [root('Divider', { axis: 'horizontal' })],
  },
  {
    component: 'Image',
    group: SampleGroup.Official,
    title: 'Image',
    components: [
      root('Image', {
        url: SAMPLE_IMAGE,
        description: 'A blue to green gradient',
        variant: 'mediumFeature',
        fit: 'cover',
      }),
    ],
  },
  {
    component: 'Icon',
    group: SampleGroup.Official,
    title: 'Icon',
    components: [root('Icon', { name: 'favorite' })],
  },
  {
    component: 'Video',
    group: SampleGroup.Official,
    title: 'Video',
    components: [
      root('Video', {
        url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      }),
    ],
  },
  {
    component: 'AudioPlayer',
    group: SampleGroup.Official,
    title: 'Audio player',
    components: [
      root('AudioPlayer', {
        url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3',
        description: 'A short sample clip',
      }),
    ],
  },
  {
    component: 'Button',
    group: SampleGroup.Official,
    title: 'Button',
    components: [
      root('Button', {
        child: 'label',
        variant: 'primary',
        action: { event: { name: 'export_report', context: { format: 'csv' } } },
      }),
      text('label', 'Export report'),
    ],
  },
  {
    component: 'TextField',
    group: SampleGroup.Official,
    title: 'Text field',
    components: [
      root('TextField', {
        label: 'Customer name',
        value: 'Acme',
        placeholder: 'Type a name',
        variant: 'shortText',
      }),
    ],
  },
  {
    component: 'CheckBox',
    group: SampleGroup.Official,
    title: 'Check box',
    components: [root('CheckBox', { label: 'Include the forecast', value: true })],
  },
  {
    component: 'ChoicePicker',
    group: SampleGroup.Official,
    title: 'Choice picker',
    components: [
      root('ChoicePicker', {
        label: 'Business units',
        variant: 'multipleSelection',
        displayStyle: 'chips',
        options: [
          { label: 'North', value: 'north' },
          { label: 'South', value: 'south' },
          { label: 'East', value: 'east' },
        ],
        value: ['north'],
      }),
    ],
  },
  {
    component: 'Slider',
    group: SampleGroup.Official,
    title: 'Slider',
    components: [root('Slider', { label: 'Discount (%)', min: 0, max: 50, value: 10 })],
  },
  {
    component: 'DateTimeInput',
    group: SampleGroup.Official,
    title: 'Date and time input',
    components: [
      root('DateTimeInput', {
        label: 'Report from',
        value: '2026-12-01',
        enableDate: true,
        enableTime: false,
      }),
    ],
  },
];

const CATALOGUE_SAMPLES: readonly Sample[] = [
  {
    component: 'Column',
    group: SampleGroup.Official,
    title: 'Column (a layout of other components)',
    components: [
      root('Column', { children: ['kpi', 'bars'] }),
      {
        id: 'kpi',
        component: 'KpiCard',
        title: 'Revenue',
        subtitle: 'Last month, INR million',
        highlights: [{ label: 'Total', value: '18.000' }],
      },
      {
        id: 'bars',
        component: 'BarChart',
        title: 'Revenue by unit',
        unit: UNIT,
        bars: [
          { label: 'North', value: '9' },
          { label: 'South', value: '6' },
        ],
      },
    ],
  },
  {
    component: 'Text',
    group: SampleGroup.Official,
    title: 'Text',
    components: [
      root('Text', { text: 'Revenue was highest in the North unit (synthetic sample).' }),
    ],
  },
  {
    component: 'Notice',
    group: SampleGroup.Basics,
    title: 'Notice',
    components: [
      root('Notice', { tone: 'WARNING', text: 'Figures for the last month are not final.' }),
    ],
  },
  {
    component: 'KpiCard',
    group: SampleGroup.Basics,
    title: 'KPI card',
    components: [
      root('KpiCard', {
        title: 'Revenue',
        subtitle: 'Last 6 months, INR million',
        highlights: [
          { label: 'Highest', value: 'North 18.000' },
          { label: 'Lowest', value: 'West 9.500' },
          { label: 'Total', value: '84.700' },
        ],
        delta: { label: 'vs previous period', value: '+6.2%', direction: 'UP' },
      }),
    ],
  },
  {
    component: 'DataTable',
    group: SampleGroup.Basics,
    title: 'Data table',
    components: [
      root('DataTable', {
        caption: 'Revenue by unit (synthetic)',
        columns: [
          { key: 'unit', label: 'Unit', align: 'left' },
          { key: 'revenue', label: 'Revenue', align: 'right' },
        ],
        rows: [
          { unit: 'North', revenue: '18.000' },
          { unit: 'South', revenue: '14.250' },
          { unit: 'East', revenue: '11.100' },
          { unit: 'West', revenue: '9.500' },
        ],
      }),
    ],
  },
  {
    component: 'FollowUpButton',
    group: SampleGroup.Basics,
    title: 'Follow-up button',
    components: [
      root('FollowUpButton', {
        label: 'Show by quarter',
        action: { event: { name: 'ask_follow_up', context: { question: 'Revenue by quarter' } } },
      }),
    ],
  },
  {
    component: 'BarChart',
    group: SampleGroup.Charts,
    title: 'Bar chart',
    components: [
      root('BarChart', {
        title: 'Revenue by unit',
        unit: UNIT,
        bars: [
          { label: 'North', value: '18' },
          { label: 'South', value: '14.25' },
          { label: 'East', value: '11.1' },
          { label: 'West', value: '9.5' },
        ],
      }),
    ],
  },
  {
    component: 'BarChart',
    group: SampleGroup.Charts,
    title: 'Bar chart, drill down',
    components: revenueMissByRegion,
    drillDown: {
      east: revenueMissEastByProduct,
      east_enterprise: revenueMissEastEnterpriseByMonth,
    },
  },
  {
    component: 'LineChart',
    group: SampleGroup.Charts,
    title: 'Line chart',
    components: [
      root('LineChart', {
        title: 'Revenue by month',
        unit: UNIT,
        categories: MONTHS,
        series: [
          { name: 'North', points: ['4', '4.5', '5', '5.5', '6', '6.4'] },
          { name: 'South', points: ['3', '3.2', '3.8', '4', '4.4', '4.6'] },
        ],
        target: { label: 'Target', value: '5' },
      }),
    ],
  },
  {
    component: 'DonutChart',
    group: SampleGroup.Charts,
    title: 'Donut chart',
    components: [
      root('DonutChart', {
        title: 'Revenue by unit',
        unit: UNIT,
        slices: SYNTHETIC_UNITS.map((label, index) => ({ label, value: String(10 - index * 2) })),
      }),
    ],
  },
  {
    component: 'WaterfallChart',
    group: SampleGroup.Charts,
    title: 'Waterfall chart',
    components: [
      root('WaterfallChart', {
        title: 'Revenue bridge',
        unit: UNIT,
        steps: [
          { label: 'Opening', value: '100', kind: 'TOTAL' },
          { label: 'New customers', value: '24', kind: 'CHANGE' },
          { label: 'Churn', value: '-9', kind: 'CHANGE' },
          { label: 'Price', value: '6', kind: 'CHANGE' },
          { label: 'Closing', value: '121', kind: 'TOTAL' },
        ],
      }),
    ],
  },
  {
    component: 'TreemapChart',
    group: SampleGroup.Charts,
    title: 'Treemap',
    components: [
      root('TreemapChart', {
        title: 'Revenue by product',
        unit: UNIT,
        nodes: [
          { label: 'Alpha', value: '30', group: 'Hardware' },
          { label: 'Beta', value: '18', group: 'Hardware' },
          { label: 'Gamma', value: '25', group: 'Software' },
          { label: 'Delta', value: '12', group: 'Software' },
        ],
      }),
    ],
  },
  {
    component: 'ScatterChart',
    group: SampleGroup.Charts,
    title: 'Scatter chart',
    components: [
      root('ScatterChart', {
        title: 'Spend against revenue',
        unit: UNIT,
        xLabel: 'Spend',
        yLabel: 'Revenue',
        points: [
          { label: 'North', x: '2', y: '18' },
          { label: 'South', x: '3', y: '14' },
          { label: 'East', x: '4.5', y: '11' },
          { label: 'West', x: '1.5', y: '9' },
        ],
      }),
    ],
  },
  {
    component: 'HeatmapChart',
    group: SampleGroup.Charts,
    title: 'Heatmap',
    components: [
      root('HeatmapChart', {
        title: 'Revenue by unit and quarter',
        unit: UNIT,
        cells: SYNTHETIC_UNITS.flatMap((row, r) =>
          ['Q1', 'Q2', 'Q3'].map((column, c) => ({
            row,
            column,
            value: String(5 + r * 2 + c * 3),
          })),
        ),
      }),
    ],
  },
  {
    component: 'StackedBarChart',
    group: SampleGroup.Charts,
    title: 'Stacked bar chart',
    components: [
      root('StackedBarChart', {
        title: 'Revenue by quarter and channel',
        unit: UNIT,
        categories: ['Q1', 'Q2', 'Q3', 'Q4'],
        series: [
          { name: 'Direct', points: ['10', '12', '14', '15'] },
          { name: 'Partners', points: ['6', '7', '8', '10'] },
        ],
      }),
    ],
  },
  {
    component: 'GaugeChart',
    group: SampleGroup.Charts,
    title: 'Gauge chart',
    components: [
      root('GaugeChart', {
        title: 'Margin',
        unit: '%',
        value: '62',
        min: '0',
        max: '100',
        target: { label: 'Target', value: '70' },
      }),
    ],
  },
  {
    component: 'VegaLiteChart',
    group: SampleGroup.Charts,
    title: 'Vega-Lite chart',
    components: [
      root('VegaLiteChart', {
        title: 'Revenue by unit',
        unit: UNIT,
        mark: 'bar',
        encoding: {
          x: { field: 'unit', type: 'nominal', title: 'Unit' },
          y: { field: 'revenue', type: 'quantitative', title: 'Revenue' },
        },
        data: [
          { unit: 'North', revenue: '18' },
          { unit: 'South', revenue: '14.25' },
          { unit: 'East', revenue: '11.1' },
        ],
      }),
    ],
  },
  {
    component: 'BulletChart',
    group: SampleGroup.Advanced,
    title: 'Bullet chart',
    components: [
      root('BulletChart', {
        title: 'Actual against target',
        unit: UNIT,
        rows: [
          { label: 'North', actual: '18', target: '16', ranges: ['10', '15', '20'] },
          { label: 'South', actual: '12', target: '15', ranges: ['10', '15', '20'] },
        ],
      }),
    ],
  },
  {
    component: 'RadarChart',
    group: SampleGroup.Advanced,
    title: 'Radar chart',
    components: [
      root('RadarChart', {
        title: 'Unit scorecard',
        unit: 'score',
        axes: ['Growth', 'Margin', 'Retention', 'Cash'].map((name) => ({ name, max: '10' })),
        profiles: [
          { name: 'North', values: ['8', '6', '7', '5'] },
          { name: 'South', values: ['5', '7', '6', '8'] },
        ],
      }),
    ],
  },
  {
    component: 'PictogramChart',
    group: SampleGroup.Advanced,
    title: 'Pictogram chart',
    components: [
      root('PictogramChart', {
        title: 'Orders by unit',
        unit: 'orders',
        perIcon: '100',
        rows: [
          { label: 'North', value: '430', icons: 4, partial: '0.3' },
          { label: 'South', value: '280', icons: 2, partial: '0.8' },
        ],
      }),
    ],
  },
  {
    component: 'BubbleChart',
    group: SampleGroup.Advanced,
    title: 'Bubble chart',
    components: [
      root('BubbleChart', {
        title: 'Growth against margin',
        unit: UNIT,
        xLabel: 'Growth',
        yLabel: 'Margin',
        sizeLabel: 'Revenue',
        points: [
          { label: 'North', x: '12', y: '30', size: '18' },
          { label: 'South', x: '8', y: '25', size: '14' },
          { label: 'East', x: '15', y: '20', size: '11' },
        ],
      }),
    ],
  },
  {
    component: 'PackedBubbleChart',
    group: SampleGroup.Advanced,
    title: 'Packed bubble chart',
    components: [
      root('PackedBubbleChart', {
        title: 'Customers by region',
        unit: UNIT,
        layout: 'grouped',
        sizeLabel: 'Revenue',
        groupLabel: 'Region',
        valueLabel: 'Revenue',
        points: [
          { label: 'Acme', size: '8', group: 'North', value: '8' },
          { label: 'Bolt', size: '5', group: 'North', value: '5' },
          { label: 'Crest', size: '6', group: 'South', value: '6' },
          { label: 'Dune', size: '3', group: 'South', value: '3' },
        ],
      }),
    ],
  },
  {
    component: 'SankeyChart',
    group: SampleGroup.Advanced,
    title: 'Sankey chart',
    components: [
      root('SankeyChart', {
        title: 'Revenue flow',
        unit: UNIT,
        nodes: [
          { id: 'direct', label: 'Direct' },
          { id: 'partner', label: 'Partners' },
          { id: 'north', label: 'North' },
          { id: 'south', label: 'South' },
        ],
        links: [
          { source: 'direct', target: 'north', value: '10' },
          { source: 'direct', target: 'south', value: '4' },
          { source: 'partner', target: 'north', value: '5' },
          { source: 'partner', target: 'south', value: '7' },
        ],
      }),
    ],
  },
  {
    component: 'BumpChart',
    group: SampleGroup.Advanced,
    title: 'Bump chart',
    components: [
      root('BumpChart', {
        title: 'Rank by quarter',
        categories: ['Q1', 'Q2', 'Q3', 'Q4'],
        series: [
          { name: 'North', ranks: [1, 2, 1, 1] },
          { name: 'South', ranks: [2, 1, 2, 3] },
          { name: 'East', ranks: [3, 3, 3, 2] },
        ],
      }),
    ],
  },
  {
    component: 'OrgChart',
    group: SampleGroup.Advanced,
    title: 'Org chart',
    components: [
      root('OrgChart', {
        title:
          'Sales organisation (synthetic): East Enterprise rests on one manager and two account executives',
        people: [
          { id: 'vp', parent: null, name: 'Anita Rao', role: 'VP Sales' },
          { id: 'north', parent: 'vp', name: 'Karan Mehta', role: 'Head of North' },
          { id: 'south', parent: 'vp', name: 'Priya Nair', role: 'Head of South' },
          { id: 'east', parent: 'vp', name: 'Rohan Iyer', role: 'Head of East' },
          { id: 'west', parent: 'vp', name: 'Meera Shah', role: 'Head of West' },
          { id: 'ent', parent: 'east', name: 'Vikram Sen', role: 'Enterprise Manager' },
          { id: 'mid', parent: 'east', name: 'Isha Bose', role: 'Mid-market Manager' },
          { id: 'smb', parent: 'east', name: 'Neha Roy', role: 'SMB Manager' },
          { id: 'ae1', parent: 'ent', name: 'Sana Khan', role: 'Account Executive' },
          { id: 'ae2', parent: 'ent', name: 'Dev Patel', role: 'Account Executive' },
          { id: 'ae3', parent: 'mid', name: 'Tarun Das', role: 'Account Executive' },
        ],
      }),
    ],
  },
  {
    component: 'SunburstChart',
    group: SampleGroup.Advanced,
    title: 'Sunburst chart',
    components: [
      root('SunburstChart', {
        title: 'Revenue hierarchy',
        unit: UNIT,
        nodes: [
          { id: 'all', parent: null, label: 'Total', value: '60' },
          { id: 'hw', parent: 'all', label: 'Hardware', value: '35' },
          { id: 'sw', parent: 'all', label: 'Software', value: '25' },
          { id: 'hw-a', parent: 'hw', label: 'Alpha', value: '20' },
          { id: 'hw-b', parent: 'hw', label: 'Beta', value: '15' },
        ],
      }),
    ],
  },
  {
    component: 'BarRaceChart',
    group: SampleGroup.Advanced,
    title: 'Bar race chart',
    components: [
      root('BarRaceChart', {
        title: 'Revenue race',
        unit: UNIT,
        frames: ['2023', '2024', '2025'].map((period, index) => ({
          period,
          entries: [
            { label: 'North', value: String(10 + index * 3) },
            { label: 'South', value: String(12 + index) },
            { label: 'East', value: String(6 + index * 4) },
          ],
        })),
      }),
    ],
  },
  {
    component: 'YouDrawItChart',
    group: SampleGroup.Advanced,
    title: 'You-draw-it chart',
    components: [
      root('YouDrawItChart', {
        title: 'Where will revenue go?',
        unit: UNIT,
        seriesName: 'Revenue',
        categories: MONTHS,
        points: ['10', '12', '13.5', '15', '16.2', '18'],
        revealFrom: 3,
      }),
    ],
  },
  {
    component: 'StoryDeck',
    group: SampleGroup.Stories,
    title: 'Story, bubbles',
    components: bubbleStory,
  },
];

/** Every sample, listed with the official Basic Catalog first (Column and Text are sampled with the catalogue's own). */
export const SAMPLES: readonly Sample[] = [
  ...CATALOGUE_SAMPLES.filter((sample) => sample.group === SampleGroup.Official),
  ...OFFICIAL_SAMPLES,
  ...CATALOGUE_SAMPLES.filter((sample) => sample.group !== SampleGroup.Official),
];
