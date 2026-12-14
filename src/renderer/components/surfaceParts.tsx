import { Alert, AlertTone, Button, Card, ButtonSize, ButtonVariant } from '../../primitives';
import { useMemo, type ReactNode } from 'react';
import {
  NoticeTone,
  type Bar,
  type BarChartComponent,
  type DeltaDirection,
  type DataTableComponent,
  type KpiCardComponent,
  type LineChartComponent,
  type NoticeComponent,
  type TextComponent,
} from '../types';
import {
  cellLeftStyles,
  cellRightStyles,
  chartBarFillStyles,
  chartCanvasStyles,
  chartFallbackStyles,
  chartListStyles,
  chartRowStyles,
  chartStyles,
  chartTitleStyles,
  chartTrackStyles,
  chartUnitStyles,
  chartValueStyles,
  headLeftStyles,
  headRightStyles,
  kpiCardStyles,
  kpiDeltaLabelStyles,
  kpiDeltaStyles,
  kpiDeltaValueStyles,
  kpiItemStyles,
  kpiLabelStyles,
  kpiListStyles,
  kpiSubtitleStyles,
  kpiTitleStyles,
  kpiValueStyles,
  tableCaptionStyles,
  tableScrollStyles,
  tableStyles,
  textStyles,
} from './styles';
import { barChartOption } from './barChartOption';
import { lineChartOption } from './lineChartOption';
import { useChart } from './useChart';

const NOTICE_TONES: Record<NoticeTone, AlertTone> = {
  [NoticeTone.Info]: AlertTone.Info,
  [NoticeTone.Warning]: AlertTone.Warning,
  [NoticeTone.Error]: AlertTone.Error,
};
const PERCENT = 100;

/** The width of a bar as a share of the largest value. Geometry only: the figure is printed as given. */
export const barShare = (value: string, largest: number): number =>
  largest > 0 ? Math.max(0, Math.min(PERCENT, (Number(value) / largest) * PERCENT)) : 0;

export const TextPart = ({ part, testId }: { part: TextComponent; testId: string }) => (
  <p className={textStyles} data-testid={testId}>
    {part.text}
  </p>
);

export const NoticePart = ({ part, testId }: { part: NoticeComponent; testId: string }) => (
  <Alert tone={NOTICE_TONES[part.tone]} testId={testId}>
    {part.text}
  </Alert>
);

// The direction is stated in text for screen readers and as a mark, never by colour alone.
const DELTA_MARK: Record<DeltaDirection, string> = { UP: '▲', DOWN: '▼', FLAT: '▬' };
const DELTA_WORD: Record<DeltaDirection, string> = { UP: 'Up', DOWN: 'Down', FLAT: 'Unchanged' };

export const KpiCardPart = ({
  part,
  testId,
  children,
}: {
  part: KpiCardComponent;
  testId: string;
  /** Extra content inside the card, such as the follow-up buttons of the A2UI catalogue. */
  children?: ReactNode;
}) => (
  <Card testId={testId} className={kpiCardStyles}>
    <h3 className={kpiTitleStyles}>{part.title}</h3>
    <p className={kpiSubtitleStyles}>{part.subtitle}</p>
    <dl className={kpiListStyles}>
      {part.highlights.map((item) => (
        <div key={item.label} className={kpiItemStyles} data-testid={`${testId}-${item.label}`}>
          <dt className={kpiLabelStyles}>{item.label}</dt>
          <dd className={kpiValueStyles}>{item.value}</dd>
        </div>
      ))}
    </dl>
    {part.delta && (
      <p className={kpiDeltaStyles} data-testid={`${testId}-delta`}>
        <span aria-hidden="true">{DELTA_MARK[part.delta.direction]}</span>
        <span className="sr-only">{DELTA_WORD[part.delta.direction]}</span>
        <span className={kpiDeltaValueStyles}>{part.delta.value}</span>
        <span className={kpiDeltaLabelStyles}>{part.delta.label}</span>
      </p>
    )}
    {children}
  </Card>
);

export const DataTablePart = ({
  part,
  testId,
  onAction,
}: {
  part: DataTableComponent;
  testId: string;
  onAction?: (id: string) => void;
}) => (
  // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a labelled scrolling region must take focus so the keyboard can scroll it
  <section className={tableScrollStyles} aria-label={part.caption} tabIndex={0}>
    <table className={tableStyles} data-testid={testId}>
      <caption className={tableCaptionStyles}>{part.caption}</caption>
      <thead>
        <tr>
          {part.columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={column.align === 'right' ? headRightStyles : headLeftStyles}
            >
              {column.label}
            </th>
          ))}
          {part.rowActions && onAction ? <td className={cellLeftStyles} aria-hidden /> : null}
        </tr>
      </thead>
      <tbody>
        {part.rows.map((row, index) => (
          <tr
            // The first column repeats (a month for every unit), so the row number is part of the key.
            key={`${index}-${row[part.columns[0]?.key ?? ''] ?? ''}`}
            data-testid={`${testId}-row-${index}`}
          >
            {part.columns.map((column) => (
              <td
                key={column.key}
                className={column.align === 'right' ? cellRightStyles : cellLeftStyles}
              >
                {row[column.key] ?? ''}
              </td>
            ))}
            {part.rowActions && onAction ? (
              <td className={cellLeftStyles}>
                {part.rowActions[index] ? (
                  <Button
                    type="button"
                    variant={ButtonVariant.Outline}
                    size={ButtonSize.ExtraSmall}
                    onClick={() => onAction(part.rowActions?.[index]?.id ?? '')}
                    testId={`${testId}-row-${index}-action`}
                  >
                    {part.rowActions[index]?.label}
                  </Button>
                ) : null}
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  </section>
);

export const BarChartPart = ({
  part,
  testId,
  onDrill,
  drillHint,
}: {
  part: BarChartComponent;
  testId: string;
  /** Called with a bar that has a drill id when it is clicked (on the chart or by keyboard). */
  onDrill?: (bar: Bar) => void;
  drillHint?: string;
}) => {
  const largest = Math.max(...part.bars.map((bar) => Number(bar.value)));
  const bySelection = useMemo(() => new Map(part.bars.map((bar) => [bar.label, bar])), [part.bars]);
  const onClick = useMemo(() => {
    if (!onDrill) return undefined;
    return (label: string) => {
      const bar = bySelection.get(label);
      if (bar?.drill) onDrill(bar);
    };
  }, [onDrill, bySelection]);
  const canvas = useChart(part, barChartOption, onClick);
  return (
    <figure className={chartStyles} data-testid={testId}>
      <figcaption className={chartTitleStyles}>
        {part.title} <span className={chartUnitStyles}>({part.unit})</span>
      </figcaption>
      {onDrill && drillHint ? (
        <p className={chartUnitStyles} data-testid={`${testId}-drill-hint`}>
          {drillHint}
        </p>
      ) : null}
      <div
        ref={canvas}
        className={chartCanvasStyles}
        data-testid={`${testId}-canvas`}
        aria-hidden="true"
      />
      <ul className={`${chartListStyles} ${chartFallbackStyles}`}>
        {part.bars.map((bar) => (
          <li key={bar.label} className={chartRowStyles} data-testid={`${testId}-bar-${bar.label}`}>
            {onDrill && bar.drill ? (
              <button
                type="button"
                onClick={() => onDrill(bar)}
                data-testid={`${testId}-bar-${bar.label}-open`}
              >
                {bar.label}
              </button>
            ) : (
              <span>{bar.label}</span>
            )}
            <span className={chartTrackStyles} aria-hidden="true">
              <span
                className={chartBarFillStyles}
                style={{ width: `${barShare(bar.value, largest)}%` }}
              />
            </span>
            <span className={chartValueStyles}>{bar.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
};

export const LineChartPart = ({
  part,
  testId,
  onDrill,
  drillHint,
}: {
  part: LineChartComponent;
  testId: string;
  /** Called with a point's next-step id when it is clicked on the chart or opened from the table. */
  onDrill?: (id: string) => void;
  /** One line telling the reader the points can be clicked; shown only when points can be opened. */
  drillHint?: string;
}) => {
  const byCategory = useMemo(
    () => new Map(part.categories.map((category, at) => [category, part.drills?.[at] ?? null])),
    [part],
  );
  const drillOf = (category: string) => byCategory.get(category) ?? null;
  const onClick = useMemo(() => {
    if (!onDrill || !part.drills) return undefined;
    return (category: string) => {
      const drill = byCategory.get(category);
      if (drill) onDrill(drill);
    };
  }, [onDrill, part.drills, byCategory]);
  const canvas = useChart(part, lineChartOption, onClick);
  return (
    <figure className={chartStyles} data-testid={testId}>
      <figcaption className={chartTitleStyles}>
        {part.title} <span className={chartUnitStyles}>({part.unit})</span>
      </figcaption>
      {onDrill && part.drills && drillHint ? (
        <p className={chartUnitStyles} data-testid={`${testId}-drill-hint`}>
          {drillHint}
        </p>
      ) : null}
      <div
        ref={canvas}
        className={chartCanvasStyles}
        data-testid={`${testId}-canvas`}
        aria-hidden="true"
      />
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
            <tr key={category} data-testid={`${testId}-point-${category}`}>
              <th scope="row">
                {onDrill && drillOf(category) ? (
                  <button
                    type="button"
                    onClick={() => onDrill(drillOf(category) ?? '')}
                    data-testid={`${testId}-point-${category}-open`}
                  >
                    {category}
                  </button>
                ) : (
                  category
                )}
              </th>
              {part.series.map((series) => (
                <td key={series.name}>{series.points[index]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};
