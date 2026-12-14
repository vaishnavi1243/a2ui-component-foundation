// The package has no i18n mechanism yet, so the fixed words of these parts live here, one place,
// until the catalogue layer passes translated text in.
export const CHART_TEXT = {
  empty: 'No data to show.',
  loading: 'Loading chart.',
  target: 'Target',
  tableRow: 'Row',
  scatterLabel: 'Point',
  tableLabel: 'Label',
  tableValue: 'Value',
  tableGroup: 'Group',
  tableStep: 'Step',
  tableKind: 'Kind',
  total: 'Total',
  increase: 'Increase',
  decrease: 'Decrease',
  unchanged: 'No change',
  tableActual: 'Actual',
  tableTarget: 'Target',
  tableBands: 'Bands',
  tableParent: 'Parent',
  tableSource: 'From',
  tableDestination: 'To',
  tableX: 'x',
  tableY: 'y',
  tableAxis: 'Axis',
  tableMax: 'Max',
  tablePeriod: 'Period',
  tableRank: 'Rank',
  tableIcons: 'Icons',
  tableEstimate: 'Your estimate',
  rank: 'Rank',
  oneIcon: (perIcon: string, unit: string) => `One icon = ${perIcon} ${unit}`,
} as const;

export const BAR_RACE_TEXT = {
  play: 'Play',
  pause: 'Pause',
  previous: 'Previous period',
  next: 'Next period',
  period: 'Period',
  showing: (period: string) => `Showing ${period}`,
} as const;

export const DRAW_TEXT = {
  instructions:
    'Drag across the chart to draw your estimate, or enter a value for each hidden period, then reveal the actual values.',
  estimateFor: (category: string) => `Your estimate for ${category}`,
  clear: 'Clear estimate',
  reveal: 'Reveal',
  revealed: 'The actual values are shown.',
  given: 'Given',
  estimate: 'Your estimate',
  actual: 'Actual',
} as const;

export const STORY_TEXT = {
  empty: 'This story has no steps.',
  previous: 'Previous step',
  next: 'Next step',
  progress: 'Story progress',
  notes: 'Notes',
  clearHighlight: 'Clear highlight',
  highlighting: (name: string) => `Highlighting ${name}`,
  stepEmpty: 'No figures were available for this step.',
  stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
} as const;
