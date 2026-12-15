import type { ReactNode } from 'react';
import {
  WaterfallStepKind,
  type DonutChartComponent,
  type GaugeChartComponent,
  type HeatmapChartComponent,
  type ScatterChartComponent,
  type StackedBarChartComponent,
  type TreemapChartComponent,
  type WaterfallChartComponent,
} from '../types';
import { donutChartOption } from './donutChartOption';
import { gaugeChartOption, gaugeMin } from './gaugeChartOption';
import { heatmapAxes, heatmapChartOption } from './heatmapChartOption';
import { scatterChartOption } from './scatterChartOption';
import { stackedBarChartOption } from './stackedBarChartOption';
import { treemapChartOption } from './treemapChartOption';
import { stepSign, waterfallChartOption } from './waterfallChartOption';
import { CHART_TEXT } from './displayText';
import {
  chartCanvasStyles,
  chartEmptyStyles,
  chartFallbackStyles,
  chartStyles,
  chartTitleStyles,
  drawableChartCanvasStyles,
  chartUnitStyles,
  gaugeTargetStyles,
} from './styles';
import { useMemo } from 'react';
import { useLinkedBinding } from '../story/StoryHighlightContext';
import {
  donutLinks,
  heatmapLinks,
  stackedBarLinks,
  treemapLinks,
  waterfallLinks,
} from './linkedHighlight';
import { useChart } from './useChart';

interface ChartFigureProps {
  title: string;
  unit: string;
  testId: string;
  /** The ref of the drawing host from useChart; absent when there is nothing to draw. */
  canvas: ReturnType<typeof useChart>;
  empty: boolean;
  /** The exact values, kept in the page for screen readers and text search. */
  values: ReactNode;
  extra?: ReactNode;
  /** True while the viewer may draw on the chart (crosshair cursor, no page scroll on touch). */
  drawable?: boolean;
}

/** A chart whose axes carry different units says so itself, so the title shows no single unit. */
const MIXED_UNIT = 'mixed';

export const ChartFigure = ({
  title,
  unit,
  testId,
  canvas,
  empty,
  values,
  extra,
  drawable = false,
}: ChartFigureProps) => (
  <figure className={chartStyles} data-testid={testId}>
    <figcaption className={chartTitleStyles}>
      {title}{' '}
      {unit === MIXED_UNIT || unit === '' ? null : (
        <span className={chartUnitStyles}>({unit})</span>
      )}
    </figcaption>
    {empty ? (
      <p className={chartEmptyStyles} role="status" data-testid={`${testId}-empty`}>
        {CHART_TEXT.empty}
      </p>
    ) : (
      <>
        <div
          ref={canvas}
          className={drawable ? drawableChartCanvasStyles : chartCanvasStyles}
          data-testid={`${testId}-canvas`}
          aria-hidden="true"
        />
        {extra}
        {values}
      </>
    )}
  </figure>
);

export const ScatterChartPart = ({
  part,
  testId = 'scatter-chart',
}: {
  part: ScatterChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, scatterChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.points.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.scatterLabel}</th>
              <th scope="col">{part.xLabel ?? 'x'}</th>
              <th scope="col">{part.yLabel ?? 'y'}</th>
            </tr>
          </thead>
          <tbody>
            {part.points.map((point, index) => (
              // Points have no id and may repeat a label, so the position is their identity.
              <tr key={`${point.label ?? ''}-${index}`} data-testid={`${testId}-point-${index}`}>
                <th scope="row">{point.label ?? ''}</th>
                <td>{point.x}</td>
                <td>{point.y}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const HeatmapChartPart = ({
  part,
  testId = 'heatmap-chart',
}: {
  part: HeatmapChartComponent;
  testId?: string;
}) => {
  const linked = useLinkedBinding(useMemo(() => heatmapLinks(part), [part]));
  const canvas = useChart(part, heatmapChartOption, undefined, linked);
  const { rows, columns } = heatmapAxes(part.cells);
  const given = new Map(part.cells.map((cell) => [`${cell.row}|${cell.column}`, cell.value]));
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.cells.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableRow}</th>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row} data-testid={`${testId}-row-${row}`}>
                <th scope="row">{row}</th>
                {columns.map((column) => (
                  <td key={column}>{given.get(`${row}|${column}`) ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const StackedBarChartPart = ({
  part,
  testId = 'stacked-bar-chart',
}: {
  part: StackedBarChartComponent;
  testId?: string;
}) => {
  const linked = useLinkedBinding(useMemo(() => stackedBarLinks(part), [part]));
  const canvas = useChart(part, stackedBarChartOption, undefined, linked);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.categories.length === 0 || part.series.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{part.unit}</th>
              {part.series.map((series) => (
                <th key={series.name} scope="col">
                  {series.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {part.categories.map((category, index) => (
              <tr key={category} data-testid={`${testId}-category-${category}`}>
                <th scope="row">{category}</th>
                {part.series.map((series) => (
                  <td key={series.name}>{series.points[index] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const GaugeChartPart = ({
  part,
  testId = 'gauge-chart',
}: {
  part: GaugeChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, gaugeChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.value === '' || part.max === ''}
      extra={
        part.target ? (
          <p className={gaugeTargetStyles} data-testid={`${testId}-target`}>
            {CHART_TEXT.target}: {part.target.label} {part.target.value}
          </p>
        ) : null
      }
      values={
        <dl className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <dt>{part.title}</dt>
          <dd data-testid={`${testId}-value`}>{part.value}</dd>
          <dt>min</dt>
          <dd>{gaugeMin(part)}</dd>
          <dt>max</dt>
          <dd>{part.max}</dd>
        </dl>
      }
    />
  );
};

export const DonutChartPart = ({
  part,
  testId = 'donut-chart',
}: {
  part: DonutChartComponent;
  testId?: string;
}) => {
  const linked = useLinkedBinding(useMemo(() => donutLinks(part), [part]));
  const canvas = useChart(part, donutChartOption, undefined, linked);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.slices.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.slices.map((slice) => (
              <tr key={slice.label} data-testid={`${testId}-slice-${slice.label}`}>
                <th scope="row">{slice.label}</th>
                <td>{slice.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

const STEP_WORDS = {
  positive: CHART_TEXT.increase,
  negative: CHART_TEXT.decrease,
  zero: CHART_TEXT.unchanged,
} as const;

export const WaterfallChartPart = ({
  part,
  testId = 'waterfall-chart',
}: {
  part: WaterfallChartComponent;
  testId?: string;
}) => {
  const linked = useLinkedBinding(useMemo(() => waterfallLinks(part), [part]));
  const canvas = useChart(part, waterfallChartOption, undefined, linked);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.steps.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableStep}</th>
              <th scope="col">{CHART_TEXT.tableKind}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.steps.map((step, index) => (
              // Step labels may repeat (two "Other" steps), so the position is the identity.
              <tr key={`${step.label}-${index}`} data-testid={`${testId}-step-${index}`}>
                <th scope="row">{step.label}</th>
                <td>
                  {step.kind === WaterfallStepKind.Total
                    ? CHART_TEXT.total
                    : STEP_WORDS[stepSign(step.value)]}
                </td>
                <td>{step.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const TreemapChartPart = ({
  part,
  testId = 'treemap-chart',
}: {
  part: TreemapChartComponent;
  testId?: string;
}) => {
  const linked = useLinkedBinding(useMemo(() => treemapLinks(part), [part]));
  const canvas = useChart(part, treemapChartOption, undefined, linked);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.nodes.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableGroup}</th>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.nodes.map((node, index) => (
              <tr
                key={`${node.group ?? ''}-${node.label}-${index}`}
                data-testid={`${testId}-node-${index}`}
              >
                <td>{node.group ?? ''}</td>
                <th scope="row">{node.label}</th>
                <td>{node.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};
