import { useId, useMemo } from 'react';
import type {
  BubbleChartComponent,
  BulletChartComponent,
  OrgChartComponent,
  BumpChartComponent,
  PackedBubbleChartComponent,
  PictogramChartComponent,
  PictogramRow,
  RadarChartComponent,
  SankeyChartComponent,
  SunburstChartComponent,
} from '../types';
import { PackedBubbleLayout } from '../types';
import { bubbleChartOption } from './bubbleChartOption';
import { orgChartOption } from './orgChartOption';
import { packedBubbleChartOption } from './packedBubbleChartOption';
import { packedBubbleMorph } from './packedBubbleMorph';
import { bulletBandCount, bulletChartOption } from './bulletChartOption';
import { bumpChartOption } from './bumpChartOption';
import { ChartFigure } from './chartParts';
import { CHART_TEXT } from './displayText';
import { radarChartOption } from './radarChartOption';
import { sankeyChartOption, sankeyLabelOf } from './sankeyChartOption';
import { sunburstChartOption } from './sunburstChartOption';
import {
  chartEmptyStyles,
  chartFallbackStyles,
  chartStyles,
  chartTitleStyles,
  chartUnitStyles,
  chartValueStyles,
  pictogramIconBackStyles,
  pictogramIconFillStyles,
  pictogramIconStyles,
  pictogramIconsStyles,
  pictogramLegendStyles,
  pictogramListStyles,
  pictogramRowStyles,
} from './styles';
import { useChart } from './useChart';

export const BulletChartPart = ({
  part,
  testId = 'bullet-chart',
}: {
  part: BulletChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, bulletChartOption);
  const bands = Array.from({ length: bulletBandCount(part) }, (_, index) => index);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.rows.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{CHART_TEXT.tableActual}</th>
              <th scope="col">{CHART_TEXT.tableTarget}</th>
              {bands.map((band) => (
                <th key={band} scope="col">
                  {`${CHART_TEXT.tableBands} ${band + 1}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {part.rows.map((row, index) => (
              // Row labels may repeat, so the position is the identity.
              <tr key={`${row.label}-${index}`} data-testid={`${testId}-row-${index}`}>
                <th scope="row">{row.label}</th>
                <td>{row.actual}</td>
                <td>{row.target}</td>
                {bands.map((band) => (
                  <td key={band}>{row.ranges[band] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const RadarChartPart = ({
  part,
  testId = 'radar-chart',
}: {
  part: RadarChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, radarChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.axes.length === 0 || part.profiles.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableAxis}</th>
              <th scope="col">{CHART_TEXT.tableMax}</th>
              {part.profiles.map((profile, index) => (
                <th key={`${profile.name}-${index}`} scope="col">
                  {profile.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {part.axes.map((axis, at) => (
              <tr key={`${axis.name}-${at}`} data-testid={`${testId}-axis-${at}`}>
                <th scope="row">{axis.name}</th>
                <td>{axis.max}</td>
                {part.profiles.map((profile, index) => (
                  <td key={`${profile.name}-${index}`}>{profile.values[at] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

/** How full the last icon is: the parsed fraction kept between 0 and 1; a missing one means full. */
export const iconFill = (partial: string): number => {
  const parsed = Number(partial);
  if (partial.trim() === '' || !Number.isFinite(parsed)) return 1;
  return Math.min(1, Math.max(0, parsed));
};

const ICON_VIEWBOX = 20;
const ICON_CENTRE = ICON_VIEWBOX / 2;
const ICON_RADIUS = 8;

const PictogramRowView = ({ row, rowId }: { row: PictogramRow; rowId: string }) => {
  const clipPrefix = useId();
  const count = Math.max(0, Math.floor(row.icons));
  const last = iconFill(row.partial);
  return (
    <li className={pictogramRowStyles} data-testid={rowId}>
      <span>{row.label}</span>
      <span className={pictogramIconsStyles} aria-hidden="true">
        {Array.from({ length: count }, (_, at) => {
          const fraction = at === count - 1 ? last : 1;
          const clipId = `${clipPrefix}-${at}`;
          return (
            <svg
              key={at}
              className={pictogramIconStyles}
              viewBox={`0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`}
              data-testid={`${rowId}-icon-${at}`}
              data-fill={fraction}
            >
              <circle
                className={pictogramIconBackStyles}
                cx={ICON_CENTRE}
                cy={ICON_CENTRE}
                r={ICON_RADIUS}
              />
              <clipPath id={clipId}>
                <rect x={0} y={0} width={ICON_VIEWBOX * fraction} height={ICON_VIEWBOX} />
              </clipPath>
              <circle
                className={pictogramIconFillStyles}
                cx={ICON_CENTRE}
                cy={ICON_CENTRE}
                r={ICON_RADIUS}
                clipPath={`url(#${clipId})`}
              />
            </svg>
          );
        })}
      </span>
      <span className={chartValueStyles} data-testid={`${rowId}-value`}>
        {row.value}
      </span>
    </li>
  );
};

/**
 * Rows of icons, one icon standing for `perIcon` units, the last icon filled as far as `partial`
 * says. The values are visible text beside the icons, so no separate screen-reader table is needed;
 * the icons themselves are decoration.
 */
export const PictogramChartPart = ({
  part,
  testId = 'pictogram-chart',
}: {
  part: PictogramChartComponent;
  testId?: string;
}) => (
  <figure className={chartStyles} data-testid={testId}>
    <figcaption className={chartTitleStyles}>
      {part.title} <span className={chartUnitStyles}>({part.unit})</span>
    </figcaption>
    {part.rows.length === 0 ? (
      <p className={chartEmptyStyles} role="status" data-testid={`${testId}-empty`}>
        {CHART_TEXT.empty}
      </p>
    ) : (
      <>
        <ul className={pictogramListStyles} data-testid={`${testId}-rows`}>
          {part.rows.map((row, index) => (
            <PictogramRowView
              key={`${row.label}-${index}`}
              row={row}
              rowId={`${testId}-row-${index}`}
            />
          ))}
        </ul>
        <p className={pictogramLegendStyles} data-testid={`${testId}-legend`}>
          {CHART_TEXT.oneIcon(part.perIcon, part.unit)}
        </p>
      </>
    )}
  </figure>
);

export const BubbleChartPart = ({
  part,
  testId = 'bubble-chart',
}: {
  part: BubbleChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, bubbleChartOption);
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
              <th scope="col">{part.xLabel}</th>
              <th scope="col">{part.yLabel}</th>
              <th scope="col">{part.sizeLabel}</th>
            </tr>
          </thead>
          <tbody>
            {part.points.map((point, index) => (
              <tr key={`${point.label}-${index}`} data-testid={`${testId}-point-${index}`}>
                <th scope="row">{point.label}</th>
                <td>{point.x}</td>
                <td>{point.y}</td>
                <td>{point.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const PackedBubbleChartPart = ({
  part,
  testId = 'packed-bubble-chart',
}: {
  part: PackedBubbleChartComponent;
  testId?: string;
}) => {
  const morph = useMemo(() => packedBubbleMorph(part), [part]);
  const canvas = useChart(part, packedBubbleChartOption, undefined, undefined, morph);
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
              <th scope="col">{part.groupLabel}</th>
              <th scope="col">{part.sizeLabel}</th>
              {part.layout === PackedBubbleLayout.Beeswarm ? (
                <th scope="col">{part.valueLabel}</th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {part.points.map((point, index) => (
              <tr key={`${point.label}-${index}`} data-testid={`${testId}-point-${index}`}>
                <th scope="row">{point.label}</th>
                <td>{point.group}</td>
                <td>{point.size}</td>
                {part.layout === PackedBubbleLayout.Beeswarm ? <td>{point.value}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const SankeyChartPart = ({
  part,
  testId = 'sankey-chart',
}: {
  part: SankeyChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, sankeyChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.links.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableSource}</th>
              <th scope="col">{CHART_TEXT.tableDestination}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.links.map((link, index) => (
              <tr
                key={`${link.source}-${link.target}-${index}`}
                data-testid={`${testId}-link-${index}`}
              >
                <th scope="row">{sankeyLabelOf(part, link.source)}</th>
                <td>{sankeyLabelOf(part, link.target)}</td>
                <td>{link.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const BumpChartPart = ({
  part,
  testId = 'bump-chart',
}: {
  part: BumpChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, bumpChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={CHART_TEXT.rank}
      testId={testId}
      canvas={canvas}
      empty={part.categories.length === 0 || part.series.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tablePeriod}</th>
              {part.series.map((series, index) => (
                <th key={`${series.name}-${index}`} scope="col">
                  {series.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {part.categories.map((category, at) => (
              <tr key={`${category}-${at}`} data-testid={`${testId}-category-${at}`}>
                <th scope="row">{category}</th>
                {part.series.map((series, index) => (
                  <td key={`${series.name}-${index}`}>{series.ranks[at] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};

export const SunburstChartPart = ({
  part,
  testId = 'sunburst-chart',
}: {
  part: SunburstChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, sunburstChartOption);
  const labelOf = new Map(part.nodes.map((node) => [node.id, node.label]));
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
              <th scope="col">{CHART_TEXT.tableParent}</th>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.nodes.map((node) => (
              <tr key={node.id} data-testid={`${testId}-node-${node.id}`}>
                <td>{node.parent === null ? '' : (labelOf.get(node.parent) ?? node.parent)}</td>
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

export const OrgChartPart = ({
  part,
  testId = 'org-chart',
}: {
  part: OrgChartComponent;
  testId?: string;
}) => {
  const canvas = useChart(part, orgChartOption);
  const nameOf = new Map(part.people.map((person) => [person.id, person.name]));
  return (
    <ChartFigure
      title={part.title}
      unit=""
      testId={testId}
      canvas={canvas}
      empty={part.people.length === 0}
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableName}</th>
              <th scope="col">{CHART_TEXT.tableRole}</th>
              <th scope="col">{CHART_TEXT.tableReportsTo}</th>
            </tr>
          </thead>
          <tbody>
            {part.people.map((person) => (
              <tr key={person.id} data-testid={`${testId}-person-${person.id}`}>
                <th scope="row">{person.name}</th>
                <td>{person.role}</td>
                <td>
                  {person.parent === null ? '' : (nameOf.get(person.parent) ?? person.parent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};
