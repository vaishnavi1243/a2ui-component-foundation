/**
 * The React half of an A2UI catalogue: one thin renderer per component name, each around a display part of
 * this package. A renderer only turns resolved A2UI props into the part's props; it recomputes nothing and
 * every figure is the exact decimal string the producer bound. Data arrays (bars, series, rows) arrive
 * through `@path` bindings.
 *
 * This package holds NO component schema. A catalogue document (owned by whichever service publishes it)
 * gives each component's definition; `buildCatalog` joins a definition to the renderer of the same name.
 */
import { useMemo } from 'react';
import { type createComponentImplementation } from '@a2ui/react';
import {
  BarChartPart,
  BarRaceChartPart,
  BubbleChartPart,
  PackedBubbleChartPart,
  BulletChartPart,
  BumpChartPart,
  PictogramChartPart,
  RadarChartPart,
  SankeyChartPart,
  SunburstChartPart,
  YouDrawItChartPart,
  ComponentType,
  DataTablePart,
  DonutChartPart,
  FlourishChartPart,
  type FlourishTemplate,
  GaugeChartPart,
  HeatmapChartPart,
  KpiCardPart,
  LineChartPart,
  NoticePart,
  NoticeTone,
  ScatterChartPart,
  StackedBarChartPart,
  StoryDeckPart,
  StoryMode,
  StoryStepPart,
  TextPart,
  TreemapChartPart,
  VegaLiteChartPart,
  WaterfallChartPart,
  type Bar,
  type BarRaceChartComponent,
  type BubbleChartComponent,
  type PackedBubbleChartComponent,
  PackedBubbleLayout,
  type BulletChartComponent,
  type BumpChartComponent,
  type PictogramChartComponent,
  type RadarChartComponent,
  type SankeyChartComponent,
  type SunburstChartComponent,
  type YouDrawItChartComponent,
  type DonutChartComponent,
  type GaugeChartComponent,
  type HeatmapChartComponent,
  type ScatterChartComponent,
  type StackedBarChartComponent,
  type StoryNote,
  type TreemapChartComponent,
  type WaterfallChartComponent,
  type BarOrientation,
  type KpiDelta,
  type KpiHighlight,
  type LineTarget,
  type LineSeries,
  type TableColumn,
  type VegaLiteEncoding,
  type VegaLiteMark,
} from '../renderer';
import { Button, ButtonVariant } from '../primitives';
import { actionRowStyles, columnStyles } from './styles';

/** A component's render function, typed as the SDK's factory takes it (props are resolved A2UI values). */
export type Render = Parameters<typeof createComponentImplementation>[1];

type NoticeToneName = 'INFO' | 'WARNING' | 'ERROR';
const NOTICE_TONE_BY_VALUE: Record<NoticeToneName, NoticeTone> = {
  INFO: NoticeTone.Info,
  WARNING: NoticeTone.Warning,
  ERROR: NoticeTone.Error,
};

/** The test id of a rendered component: `a2ui-` plus the component's own A2UI id. */
const testIdOf = (componentId: string): string => `a2ui-${componentId}`;

const renderColumn: Render = ({ props, buildChild }) => (
  <div className={columnStyles} data-testid="a2ui-column">
    {((props.children ?? []) as string[]).map((childId) => (
      <div key={childId}>{buildChild(childId)}</div>
    ))}
  </div>
);

const renderText: Render = ({ props, context }) => (
  <TextPart
    part={{
      id: context.componentModel.id,
      type: ComponentType.Text,
      text: String(props.text ?? ''),
    }}
    testId={testIdOf(context.componentModel.id)}
  />
);

const renderNotice: Render = ({ props, context }) => (
  <NoticePart
    part={{
      id: context.componentModel.id,
      type: ComponentType.Notice,
      tone: NOTICE_TONE_BY_VALUE[props.tone as NoticeToneName],
      text: String(props.text ?? ''),
    }}
    testId={testIdOf(context.componentModel.id)}
  />
);

const renderFollowUpButton: Render = ({ props, context }) => (
  <Button
    variant={ButtonVariant.Outline}
    onClick={() => void props.action()}
    testId={testIdOf(context.componentModel.id)}
  >
    {String(props.label ?? '')}
  </Button>
);

const renderKpiCard: Render = ({ props, context, buildChild }) => {
  const highlights = props.highlights as KpiHighlight[] | undefined;
  const delta = props.delta as KpiDelta | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.KpiCard as const,
      title: String(props.title ?? ''),
      subtitle: String(props.subtitle ?? ''),
      status: 'CALCULATED' as const,
      highlights: highlights ?? [],
      ...(delta ? { delta } : {}),
    }),
    [id, props.title, props.subtitle, highlights, delta],
  );
  const actionIds = (props.actions ?? []) as string[];
  return (
    <KpiCardPart part={part} testId={testIdOf(id)}>
      {actionIds.length > 0 && (
        <div className={actionRowStyles} data-testid={`${testIdOf(id)}-actions`}>
          {actionIds.map((childId) => (
            <span key={childId}>{buildChild(childId)}</span>
          ))}
        </div>
      )}
    </KpiCardPart>
  );
};

const renderDataTable: Render = ({ props, context }) => {
  const columns = props.columns as TableColumn[] | undefined;
  const rows = props.rows as Array<Record<string, string>> | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.DataTable as const,
      caption: String(props.caption ?? ''),
      columns: columns ?? [],
      rows: rows ?? [],
    }),
    [id, props.caption, columns, rows],
  );
  return <DataTablePart part={part} testId={testIdOf(id)} />;
};

const renderBarChart: Render = ({ props, context }) => {
  const bars = props.bars as Bar[] | undefined;
  const orientation = props.orientation as BarOrientation | undefined;
  const drillEvent = props.drillEvent;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.BarChart as const,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      bars: bars ?? [],
      ...(orientation ? { orientation } : {}),
    }),
    [id, props.title, props.unit, bars, orientation],
  );
  // A click sends one A2UI event: the literal event name and only the bar's drill id. The app decides
  // what an id means, from its own list.
  const onDrill = useMemo(
    () =>
      drillEvent
        ? (bar: Bar) =>
            void context.dispatchAction({
              event: { name: drillEvent, context: { question: bar.drill } },
            })
        : undefined,
    [drillEvent, context],
  );
  return part.bars.length > 0 ? (
    <BarChartPart
      part={part}
      testId={testIdOf(id)}
      onDrill={onDrill}
      drillHint={props.drillHint === undefined ? undefined : String(props.drillHint)}
    />
  ) : null;
};

const renderLineChart: Render = ({ props, context }) => {
  const categories = props.categories as string[] | undefined;
  const series = props.series as LineSeries[] | undefined;
  const target = props.target as LineTarget | undefined;
  const drills = props.drills as Array<string | null> | undefined;
  const drillEvent = props.drillEvent;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.LineChart as const,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      categories: categories ?? [],
      series: series ?? [],
      ...(target ? { target } : {}),
      ...(drills ? { drills } : {}),
    }),
    [id, props.title, props.unit, categories, series, target, drills],
  );
  // A click sends one A2UI event: the literal event name and only the point's step id.
  const onDrill = useMemo(
    () =>
      drillEvent
        ? (drill: string) =>
            void context.dispatchAction({
              event: { name: drillEvent, context: { question: drill } },
            })
        : undefined,
    [drillEvent, context],
  );
  return part.series.length > 0 ? (
    <LineChartPart
      part={part}
      testId={testIdOf(id)}
      onDrill={onDrill}
      drillHint={props.drillHint === undefined ? undefined : String(props.drillHint)}
    />
  ) : null;
};

const renderVegaLiteChart: Render = ({ props, context }) => {
  const encoding = props.encoding as VegaLiteEncoding | undefined;
  const data = props.data as Array<Record<string, string>> | undefined;
  const mark = props.mark as VegaLiteMark | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () =>
      encoding && mark
        ? {
            id,
            type: ComponentType.VegaLiteChart as const,
            title: String(props.title ?? ''),
            ...(props.description === undefined ? {} : { description: String(props.description) }),
            unit: String(props.unit ?? ''),
            mark,
            encoding,
            data: data ?? [],
          }
        : null,
    [id, props.title, props.description, props.unit, mark, encoding, data],
  );
  // The part checks the description itself (mark, fields, exact decimals, bounded rows) and shows a note
  // for one it cannot draw; a description with no mark or encoding at all draws nothing.
  return part === null ? null : <VegaLiteChartPart part={part} testId={testIdOf(id)} />;
};

const renderFlourishChart: Render = ({ props, context }) => {
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.FlourishChart as const,
      title: String(props.title ?? ''),
      ...(props.description === undefined ? {} : { description: String(props.description) }),
      visualizationId: String(props.visualizationId ?? ''),
      template: props.template as FlourishTemplate,
    }),
    [id, props.title, props.description, props.visualizationId, props.template],
  );
  return <FlourishChartPart part={part} testId={testIdOf(id)} />;
};

/** A figure chart whose catalogue props map one to one onto its display part (no figure is recomputed). */
const renderDonutChart: Render = ({ props, context }) => {
  const slices = props.slices as DonutChartComponent['slices'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<DonutChartComponent>(
    () => ({
      id,
      type: ComponentType.DonutChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      slices: slices ?? [],
    }),
    [id, props.title, props.unit, slices],
  );
  return <DonutChartPart part={part} testId={testIdOf(id)} />;
};

const renderWaterfallChart: Render = ({ props, context }) => {
  const steps = props.steps as WaterfallChartComponent['steps'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<WaterfallChartComponent>(
    () => ({
      id,
      type: ComponentType.WaterfallChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      steps: steps ?? [],
    }),
    [id, props.title, props.unit, steps],
  );
  return <WaterfallChartPart part={part} testId={testIdOf(id)} />;
};

const renderTreemapChart: Render = ({ props, context }) => {
  const nodes = props.nodes as TreemapChartComponent['nodes'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<TreemapChartComponent>(
    () => ({
      id,
      type: ComponentType.TreemapChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
    }),
    [id, props.title, props.unit, nodes],
  );
  return <TreemapChartPart part={part} testId={testIdOf(id)} />;
};

const renderScatterChart: Render = ({ props, context }) => {
  const points = props.points as ScatterChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<ScatterChartComponent>(
    () => ({
      id,
      type: ComponentType.ScatterChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      ...(props.xLabel === undefined ? {} : { xLabel: String(props.xLabel) }),
      ...(props.yLabel === undefined ? {} : { yLabel: String(props.yLabel) }),
      points: points ?? [],
    }),
    [id, props.title, props.unit, props.xLabel, props.yLabel, points],
  );
  return <ScatterChartPart part={part} testId={testIdOf(id)} />;
};

const renderHeatmapChart: Render = ({ props, context }) => {
  const cells = props.cells as HeatmapChartComponent['cells'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<HeatmapChartComponent>(
    () => ({
      id,
      type: ComponentType.HeatmapChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      cells: cells ?? [],
    }),
    [id, props.title, props.unit, cells],
  );
  return <HeatmapChartPart part={part} testId={testIdOf(id)} />;
};

const renderStackedBarChart: Render = ({ props, context }) => {
  const categories = props.categories as StackedBarChartComponent['categories'] | undefined;
  const series = props.series as StackedBarChartComponent['series'] | undefined;
  const orientation = props.orientation as StackedBarChartComponent['orientation'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<StackedBarChartComponent>(
    () => ({
      id,
      type: ComponentType.StackedBarChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      categories: categories ?? [],
      series: series ?? [],
      ...(orientation ? { orientation } : {}),
    }),
    [id, props.title, props.unit, categories, series, orientation],
  );
  return <StackedBarChartPart part={part} testId={testIdOf(id)} />;
};

const renderGaugeChart: Render = ({ props, context }) => {
  const target = props.target as GaugeChartComponent['target'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<GaugeChartComponent>(
    () => ({
      id,
      type: ComponentType.GaugeChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      value: String(props.value ?? ''),
      max: String(props.max ?? ''),
      ...(props.min === undefined ? {} : { min: String(props.min) }),
      ...(target ? { target } : {}),
    }),
    [id, props.title, props.unit, props.value, props.max, props.min, target],
  );
  return <GaugeChartPart part={part} testId={testIdOf(id)} />;
};

/** A story: its steps are StoryStep components, built as children and paged (or scrolled) by the part. */
const renderStoryDeck: Render = ({ props, context, buildChild }) => {
  const stepIds = (props.steps ?? []) as string[];
  const mode = props.mode === StoryMode.Scroll ? StoryMode.Scroll : StoryMode.Click;
  return (
    <StoryDeckPart
      title={String(props.title ?? '')}
      mode={mode}
      steps={stepIds.map((stepId) => buildChild(stepId))}
      testId={testIdOf(context.componentModel.id)}
    />
  );
};

const renderStoryStep: Render = ({ props, context, buildChild }) => {
  const notes = props.notes as StoryNote[] | undefined;
  const childIds = (props.children ?? []) as string[];
  return (
    <StoryStepPart
      headline={String(props.headline ?? '')}
      caption={String(props.caption ?? '')}
      notes={notes}
      testId={testIdOf(context.componentModel.id)}
    >
      {childIds.map((childId) => (
        <div key={childId}>{buildChild(childId)}</div>
      ))}
    </StoryStepPart>
  );
};

const renderBulletChart: Render = ({ props, context }) => {
  const rows = props.rows as BulletChartComponent['rows'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BulletChartComponent>(
    () => ({
      id,
      type: ComponentType.BulletChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      rows: rows ?? [],
    }),
    [id, props.title, props.unit, rows],
  );
  return <BulletChartPart part={part} testId={testIdOf(id)} />;
};

const renderRadarChart: Render = ({ props, context }) => {
  const axes = props.axes as RadarChartComponent['axes'] | undefined;
  const profiles = props.profiles as RadarChartComponent['profiles'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<RadarChartComponent>(
    () => ({
      id,
      type: ComponentType.RadarChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      axes: axes ?? [],
      profiles: profiles ?? [],
    }),
    [id, props.title, props.unit, axes, profiles],
  );
  return <RadarChartPart part={part} testId={testIdOf(id)} />;
};

const renderPictogramChart: Render = ({ props, context }) => {
  const rows = props.rows as PictogramChartComponent['rows'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<PictogramChartComponent>(
    () => ({
      id,
      type: ComponentType.PictogramChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      perIcon: String(props.perIcon ?? ''),
      rows: rows ?? [],
    }),
    [id, props.title, props.unit, props.perIcon, rows],
  );
  return <PictogramChartPart part={part} testId={testIdOf(id)} />;
};

const renderBubbleChart: Render = ({ props, context }) => {
  const points = props.points as BubbleChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BubbleChartComponent>(
    () => ({
      id,
      type: ComponentType.BubbleChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      xLabel: String(props.xLabel ?? ''),
      yLabel: String(props.yLabel ?? ''),
      sizeLabel: String(props.sizeLabel ?? ''),
      points: points ?? [],
    }),
    [id, props.title, props.unit, props.xLabel, props.yLabel, props.sizeLabel, points],
  );
  return <BubbleChartPart part={part} testId={testIdOf(id)} />;
};

const renderPackedBubbleChart: Render = ({ props, context }) => {
  const points = props.points as PackedBubbleChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<PackedBubbleChartComponent>(
    () => ({
      id,
      type: ComponentType.PackedBubbleChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      layout: (props.layout as PackedBubbleLayout | undefined) ?? PackedBubbleLayout.Packed,
      sizeLabel: String(props.sizeLabel ?? ''),
      groupLabel: String(props.groupLabel ?? ''),
      valueLabel: String(props.valueLabel ?? ''),
      points: points ?? [],
    }),
    [
      id,
      props.title,
      props.unit,
      props.layout,
      props.sizeLabel,
      props.groupLabel,
      props.valueLabel,
      points,
    ],
  );
  return <PackedBubbleChartPart part={part} testId={testIdOf(id)} />;
};

const renderSankeyChart: Render = ({ props, context }) => {
  const nodes = props.nodes as SankeyChartComponent['nodes'] | undefined;
  const links = props.links as SankeyChartComponent['links'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<SankeyChartComponent>(
    () => ({
      id,
      type: ComponentType.SankeyChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
      links: links ?? [],
    }),
    [id, props.title, props.unit, nodes, links],
  );
  return <SankeyChartPart part={part} testId={testIdOf(id)} />;
};

const renderBumpChart: Render = ({ props, context }) => {
  const categories = props.categories as BumpChartComponent['categories'] | undefined;
  const series = props.series as BumpChartComponent['series'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BumpChartComponent>(
    () => ({
      id,
      type: ComponentType.BumpChart,
      title: String(props.title ?? ''),
      categories: categories ?? [],
      series: series ?? [],
    }),
    [id, props.title, categories, series],
  );
  return <BumpChartPart part={part} testId={testIdOf(id)} />;
};

const renderSunburstChart: Render = ({ props, context }) => {
  const nodes = props.nodes as SunburstChartComponent['nodes'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<SunburstChartComponent>(
    () => ({
      id,
      type: ComponentType.SunburstChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
    }),
    [id, props.title, props.unit, nodes],
  );
  return <SunburstChartPart part={part} testId={testIdOf(id)} />;
};

const renderBarRaceChart: Render = ({ props, context }) => {
  const frames = props.frames as BarRaceChartComponent['frames'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BarRaceChartComponent>(
    () => ({
      id,
      type: ComponentType.BarRaceChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      frames: frames ?? [],
    }),
    [id, props.title, props.unit, frames],
  );
  return <BarRaceChartPart part={part} testId={testIdOf(id)} />;
};

/** `revealFrom` is a literal whole number in the surface, never a path; the points are held back by the part until the viewer reveals them. */
const renderYouDrawItChart: Render = ({ props, context }) => {
  const categories = props.categories as YouDrawItChartComponent['categories'] | undefined;
  const points = props.points as YouDrawItChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<YouDrawItChartComponent>(
    () => ({
      id,
      type: ComponentType.YouDrawItChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      seriesName: String(props.seriesName ?? ''),
      categories: categories ?? [],
      points: points ?? [],
      revealFrom: Number(props.revealFrom ?? 1),
    }),
    [id, props.title, props.unit, props.seriesName, categories, points, props.revealFrom],
  );
  return <YouDrawItChartPart part={part} testId={testIdOf(id)} />;
};

/** One renderer per component name: the React half of the catalogue. */
export const RENDERERS: Record<string, Render> = {
  Column: renderColumn,
  Text: renderText,
  Notice: renderNotice,
  KpiCard: renderKpiCard,
  FollowUpButton: renderFollowUpButton,
  DataTable: renderDataTable,
  BarChart: renderBarChart,
  LineChart: renderLineChart,
  VegaLiteChart: renderVegaLiteChart,
  FlourishChart: renderFlourishChart,
  DonutChart: renderDonutChart,
  WaterfallChart: renderWaterfallChart,
  TreemapChart: renderTreemapChart,
  ScatterChart: renderScatterChart,
  HeatmapChart: renderHeatmapChart,
  StackedBarChart: renderStackedBarChart,
  GaugeChart: renderGaugeChart,
  StoryDeck: renderStoryDeck,
  StoryStep: renderStoryStep,
  BulletChart: renderBulletChart,
  RadarChart: renderRadarChart,
  PictogramChart: renderPictogramChart,
  BubbleChart: renderBubbleChart,
  PackedBubbleChart: renderPackedBubbleChart,
  SankeyChart: renderSankeyChart,
  BumpChart: renderBumpChart,
  SunburstChart: renderSunburstChart,
  BarRaceChart: renderBarRaceChart,
  YouDrawItChart: renderYouDrawItChart,
};
