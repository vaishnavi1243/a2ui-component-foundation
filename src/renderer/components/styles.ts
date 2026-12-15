import { cn } from '../../primitives';

// `reveal-stagger` (theme.css) shows the answer's parts one after another, not all at once.
export const surfaceStyles = cn('flex flex-col gap-4 reveal-stagger');
export const textStyles = cn('text-base');
export const kpiTitleStyles = cn(
  'text-[length:var(--a2ui-kpi-card-title-size,var(--text-lg))] leading-[var(--text-lg--line-height)] font-semibold',
);
export const kpiSubtitleStyles = cn('text-sm text-muted-foreground');
export const kpiListStyles = cn('mt-3 grid gap-2 sm:grid-cols-3');
export const kpiItemStyles = cn('flex flex-col rounded-md bg-muted px-3 py-2');
export const kpiLabelStyles = cn(
  'text-[length:var(--a2ui-kpi-card-label-size,var(--text-xs))] leading-[var(--text-xs--line-height)] font-medium uppercase text-muted-foreground',
);
export const kpiDeltaStyles = cn(
  'mt-3 flex items-center gap-2 text-[length:var(--a2ui-kpi-card-delta-size,var(--text-sm))] leading-[var(--text-sm--line-height)] tabular-nums',
  'text-[color:var(--a2ui-kpi-card-delta-color,inherit)]',
);
export const kpiDeltaValueStyles = cn('font-mono font-medium');
export const kpiDeltaLabelStyles = cn('text-muted-foreground');
export const kpiValueStyles = cn(
  'font-mono text-[length:var(--a2ui-kpi-card-value-size,var(--text-sm))] leading-[var(--text-sm--line-height)] tabular-nums',
);
// A wide table scrolls inside its own box, never the page; the box takes focus so the keyboard can scroll it.
export const tableScrollStyles = cn(
  'max-w-full overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring',
);
export const tableStyles = cn(
  'w-full border-collapse text-[length:var(--a2ui-data-table-font-size,var(--text-sm))] leading-[var(--text-sm--line-height)]',
  'bg-[color:var(--a2ui-data-table-background,transparent)]',
);
export const tableCaptionStyles = cn('pb-2 text-left text-sm text-muted-foreground');
export const headLeftStyles = cn(
  'border-b border-[color:var(--a2ui-data-table-divider-color,var(--border))] py-[var(--a2ui-data-table-density,calc(var(--spacing)*1))] text-left font-medium',
  'bg-[color:var(--a2ui-data-table-header-background,transparent)] text-[color:var(--a2ui-data-table-header-color,inherit)]',
);
export const headRightStyles = cn(
  'border-b border-[color:var(--a2ui-data-table-divider-color,var(--border))] py-[var(--a2ui-data-table-density,calc(var(--spacing)*1))] pl-[var(--a2ui-data-table-cell-padding-x,calc(var(--spacing)*4))] text-right font-medium',
  'bg-[color:var(--a2ui-data-table-header-background,transparent)] text-[color:var(--a2ui-data-table-header-color,inherit)]',
);
export const cellLeftStyles = cn(
  'border-b border-[color:var(--a2ui-data-table-divider-color,var(--border))] py-[var(--a2ui-data-table-density,calc(var(--spacing)*1))] text-left',
);
export const cellRightStyles = cn(
  'border-b border-[color:var(--a2ui-data-table-divider-color,var(--border))] py-[var(--a2ui-data-table-density,calc(var(--spacing)*1))] pl-[var(--a2ui-data-table-cell-padding-x,calc(var(--spacing)*4))] text-right font-mono tabular-nums',
);
// `relative` and `overflow-clip` (both axes, so a long table never stretches the page) keep the screen-reader-only values table inside its figure: an absolutely positioned
// table would otherwise be placed against a distant ancestor and widen the page.
export const chartStyles = cn('relative flex min-w-0 flex-col gap-2 overflow-clip');
export const chartTitleStyles = cn('text-sm font-medium');
export const chartListStyles = cn('flex flex-col gap-2');
export const chartRowStyles = cn(
  'grid grid-cols-[4rem_minmax(0,1fr)_7rem] items-center gap-3 text-sm sm:grid-cols-[5rem_minmax(0,1fr)_9rem]',
);
export const chartTrackStyles = cn('h-4 rounded bg-muted');
export const chartBarStyles = cn('h-4 rounded bg-primary');
export const chartValueStyles = cn('text-right font-mono tabular-nums');
export const chartUnitStyles = cn('text-xs text-muted-foreground');
export const kpiCardStyles = cn(
  'max-w-[var(--a2ui-kpi-card-max-width,none)] p-[var(--a2ui-kpi-card-padding,var(--a2ui-card-padding,calc(var(--spacing)*4)))]',
  'rounded-[var(--a2ui-kpi-card-radius,var(--a2ui-card-radius,var(--radius-lg)))]',
  'bg-[color:var(--a2ui-kpi-card-background,var(--a2ui-card-background,var(--card)))]',
  'border-[color:var(--a2ui-kpi-card-border-color,var(--a2ui-card-border-color,var(--border)))]',
);
export const chartBarFillStyles = cn('block h-4 rounded bg-primary');
export const chartCanvasStyles = cn('h-64 w-full');
export const drawableChartCanvasStyles = cn('h-64 w-full cursor-crosshair touch-none');
// The figures stay in the page for screen readers and text search; the drawing is aria-hidden.
export const chartFallbackStyles = cn('sr-only');

// A Flourish embed fills the width and has no frame border of its own.
export const flourishFrameStyles = cn('w-full border-0');
export const flourishCreditStyles = cn('text-xs text-muted-foreground');

export const chartEmptyStyles = cn('text-sm text-muted-foreground');
export const gaugeTargetStyles = cn('text-xs text-muted-foreground');

export const storyDeckStyles = cn(
  'flex min-w-0 max-w-full flex-col gap-4 focus-visible:outline-2 focus-visible:outline-ring',
);
export const storyTitleStyles = cn('text-lg font-semibold');
export const storyNavStyles = cn('flex flex-wrap items-center gap-3');
export const storyIndicatorStyles = cn('text-sm text-muted-foreground tabular-nums');
// The stepper: one numbered, titled tab per step, the current one underlined and filled.
export const storyProgressStyles = cn(
  'm-0 flex basis-full list-none flex-wrap items-stretch gap-x-1 gap-y-1 border-b border-border p-0',
);
export const storyProgressItemStyles = cn(
  '[font-family:inherit] group -mb-px flex min-h-11 items-center gap-2 border-b-2 border-transparent px-3 text-left text-sm text-muted-foreground',
  'hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring',
  'aria-[current=step]:border-foreground aria-[current=step]:font-semibold aria-[current=step]:text-foreground',
);
export const storyProgressDotStyles = cn(
  'flex size-6 shrink-0 items-center justify-center border border-border bg-muted text-xs font-semibold tabular-nums',
  'group-aria-[current=step]:border-foreground group-aria-[current=step]:bg-primary group-aria-[current=step]:text-primary-foreground',
);
export const storyProgressTitleStyles = cn('hidden max-w-48 truncate sm:inline');
export const storyNavButtonStyles = cn('h-11 min-w-11');
export const storyStageStyles = cn(
  'min-w-0 transition-opacity duration-200 motion-reduce:transition-none',
);
export const storyStageHiddenStyles = cn('opacity-0');
export const storyStageShownStyles = cn('opacity-100');
export const storyScrollNavStyles = cn(
  'sticky top-0 z-10 flex flex-wrap items-center gap-3 bg-background py-2',
);
export const storyScrollSectionsStyles = cn('flex flex-col gap-8');
export const storyStepStyles = cn('flex flex-col gap-4');
// The heading takes focus when the step changes (so a screen reader reads it); it is not a control, so no ring.
export const storyHeadlineStyles = cn('text-xl font-semibold tracking-tight focus:outline-none');
export const storyFigureStyles = cn('font-semibold tabular-nums text-foreground');
export const storyStepEmptyStyles = cn('text-sm text-muted-foreground');
export const storyCaptionStyles = cn('max-w-prose text-base leading-relaxed text-muted-foreground');
export const storyNotesStyles = cn('text-sm');
export const storyNoteLabelStyles = cn('font-medium');
export const storyStepBodyStyles = cn('flex flex-col gap-4 border border-border bg-card p-4');
export const storyClearHighlightStyles = cn(
  '[font-family:inherit] self-start rounded-md border border-border px-2 py-1 text-sm underline focus-visible:outline-2 focus-visible:outline-ring',
);

export const pictogramListStyles = cn('flex flex-col gap-2');
export const pictogramRowStyles = cn('grid grid-cols-[6rem_1fr_9rem] items-center gap-3 text-sm');
export const pictogramIconsStyles = cn('flex flex-wrap gap-1');
export const pictogramIconStyles = cn('h-5 w-5');
export const pictogramIconBackStyles = cn('fill-muted');
export const pictogramIconFillStyles = cn('fill-primary');
export const pictogramLegendStyles = cn('text-xs text-muted-foreground');

export const raceControlsStyles = cn('flex flex-wrap items-center gap-3');
export const raceSliderStyles = cn('flex items-center gap-2 text-sm');
export const raceRangeStyles = cn(
  'w-48 accent-primary focus-visible:outline-2 focus-visible:outline-ring',
);

export const drawControlsStyles = cn('flex flex-col gap-2 text-sm');
export const drawActionsStyles = cn('flex gap-2');
export const drawFieldStyles = cn('flex items-center gap-2');
export const drawInputStyles = cn(
  'text-[length:var(--text-sm)] w-32 rounded-md border border-border bg-background px-2 py-1 font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-ring',
);
