import { Button, ButtonSize, ButtonVariant } from '../../primitives';
import { useCallback, useId, useMemo, useState } from 'react';
import { usePrefersReducedMotion } from '../story/usePrefersReducedMotion';
import type { BarRaceChartComponent, YouDrawItChartComponent } from '../types';
import { barRaceAxisMax, barRaceChartOption, type BarRaceView } from './barRaceChartOption';
import { ChartFigure } from './chartParts';
import { BAR_RACE_TEXT, CHART_TEXT, DRAW_TEXT } from './displayText';
import {
  chartFallbackStyles,
  drawActionsStyles,
  drawControlsStyles,
  drawFieldStyles,
  drawInputStyles,
  raceControlsStyles,
  raceRangeStyles,
  raceSliderStyles,
} from './styles';
import { useBarRace } from './useBarRace';
import { useChart } from './useChart';
import { useDrawOnChart } from './useDrawOnChart';
import { youDrawItChartOption, type YouDrawItView } from './youDrawItChartOption';

const EMPTY_FRAME = { period: '', entries: [] };

/**
 * One period of a bar race at a time, moved by the viewer: Play/Pause (not offered with reduced
 * motion), previous, next and a period slider. The chart itself never animates; every period's
 * figures are in the screen-reader table, and the shown period is announced politely.
 */
export const BarRaceChartPart = ({
  part,
  testId = 'bar-race-chart',
}: {
  part: BarRaceChartComponent;
  testId?: string;
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const race = useBarRace(part.frames.length, reducedMotion);
  const sliderId = useId();
  const frame = part.frames[race.index] ?? EMPTY_FRAME;
  const axisMax = useMemo(() => barRaceAxisMax(part), [part]);
  const view = useMemo<BarRaceView>(
    () => ({ unit: part.unit, frame, axisMax }),
    [part.unit, frame, axisMax],
  );
  const canvas = useChart(view, barRaceChartOption);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      empty={part.frames.length === 0}
      extra={
        <div className={raceControlsStyles} data-testid={`${testId}-controls`}>
          {reducedMotion ? null : (
            <Button
              type="button"
              variant={ButtonVariant.Outline}
              size={ButtonSize.ExtraSmall}
              onClick={race.togglePlay}
              testId={`${testId}-play`}
            >
              {race.isPlaying ? BAR_RACE_TEXT.pause : BAR_RACE_TEXT.play}
            </Button>
          )}
          <Button
            type="button"
            variant={ButtonVariant.Outline}
            size={ButtonSize.ExtraSmall}
            disabled={race.atStart}
            onClick={race.previous}
            testId={`${testId}-previous`}
          >
            {BAR_RACE_TEXT.previous}
          </Button>
          <Button
            type="button"
            variant={ButtonVariant.Outline}
            size={ButtonSize.ExtraSmall}
            disabled={race.atEnd}
            onClick={race.next}
            testId={`${testId}-next`}
          >
            {BAR_RACE_TEXT.next}
          </Button>
          <div className={raceSliderStyles}>
            <label htmlFor={sliderId}>{BAR_RACE_TEXT.period}</label>
            <input
              id={sliderId}
              type="range"
              className={raceRangeStyles}
              min={0}
              max={Math.max(0, part.frames.length - 1)}
              step={1}
              value={race.index}
              aria-valuetext={frame.period}
              onChange={(event) => race.goTo(Number(event.target.value))}
              data-testid={`${testId}-slider`}
            />
            <span data-testid={`${testId}-period`}>{frame.period}</span>
          </div>
          <p
            role="status"
            aria-live="polite"
            className={chartFallbackStyles}
            data-testid={`${testId}-status`}
          >
            {BAR_RACE_TEXT.showing(frame.period)}
          </p>
        </div>
      }
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tablePeriod}</th>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{CHART_TEXT.tableValue}</th>
            </tr>
          </thead>
          <tbody>
            {part.frames.flatMap((each, at) =>
              each.entries.map((entry, entryAt) => (
                <tr key={`${at}-${entryAt}`} data-testid={`${testId}-frame-${at}-entry-${entryAt}`}>
                  <th scope="row">{each.period}</th>
                  <td>{entry.label}</td>
                  <td>{entry.value}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      }
    />
  );
};

/**
 * A line with its last periods hidden: the viewer draws an estimate across the chart with the mouse,
 * pen or finger, or types one value per hidden period (the keyboard route; a drawn point fills the
 * same input), then reveals the actual line, shown beside the estimate line. Nothing is scored or compared. Before the
 * reveal the hidden values are neither drawn nor in the page (not even the screen-reader table);
 * only the visible points are given to the chart and the table.
 */
export const YouDrawItChartPart = ({
  part,
  testId = 'you-draw-it-chart',
}: {
  part: YouDrawItChartComponent;
  testId?: string;
}) => {
  const [estimates, setEstimates] = useState<Record<number, string>>({});
  const [revealRequested, setRevealRequested] = useState(false);
  const revealFrom = Math.min(Math.max(1, Math.floor(part.revealFrom)), part.categories.length);
  const hidden = part.categories
    .slice(revealFrom)
    .map((category, at) => ({ category, at: revealFrom + at }));
  const revealed = revealRequested || hidden.length === 0;
  const view = useMemo<YouDrawItView>(
    () => ({
      unit: part.unit,
      seriesName: part.seriesName,
      categories: part.categories,
      shown: revealed ? part.points : part.points.slice(0, revealFrom),
      estimates,
      revealFrom,
      revealed,
    }),
    [part.unit, part.seriesName, part.categories, part.points, estimates, revealFrom, revealed],
  );
  const canvas = useChart(view, youDrawItChartOption);
  const mergeEstimates = useCallback(
    (patch: Record<number, string>) => setEstimates((current) => ({ ...current, ...patch })),
    [],
  );
  useDrawOnChart(canvas, {
    enabled: !revealed && hidden.length > 0,
    revealFrom,
    length: part.categories.length,
    onStroke: mergeEstimates,
  });
  const rows = part.categories.slice(0, revealed ? part.categories.length : revealFrom);
  return (
    <ChartFigure
      title={part.title}
      unit={part.unit}
      testId={testId}
      canvas={canvas}
      drawable={!revealed && hidden.length > 0}
      empty={part.categories.length === 0}
      extra={
        hidden.length === 0 ? null : (
          <fieldset className={drawControlsStyles} data-testid={`${testId}-controls`}>
            <legend>{DRAW_TEXT.instructions}</legend>
            {hidden.map(({ category, at }) => (
              <label key={`${category}-${at}`} className={drawFieldStyles}>
                <span>{DRAW_TEXT.estimateFor(category)}</span>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className={drawInputStyles}
                  value={estimates[at] ?? ''}
                  disabled={revealed}
                  onChange={(event) =>
                    setEstimates((current) => ({ ...current, [at]: event.target.value }))
                  }
                  data-testid={`${testId}-estimate-${at}`}
                />
              </label>
            ))}
            {revealed ? (
              <p role="status" data-testid={`${testId}-revealed`}>
                {DRAW_TEXT.revealed}
              </p>
            ) : (
              <div className={drawActionsStyles}>
                <Button
                  type="button"
                  variant={ButtonVariant.Outline}
                  size={ButtonSize.ExtraSmall}
                  onClick={() => setEstimates({})}
                  testId={`${testId}-clear`}
                >
                  {DRAW_TEXT.clear}
                </Button>
                <Button
                  type="button"
                  variant={ButtonVariant.Outline}
                  size={ButtonSize.ExtraSmall}
                  onClick={() => setRevealRequested(true)}
                  testId={`${testId}-reveal`}
                >
                  {DRAW_TEXT.reveal}
                </Button>
              </div>
            )}
          </fieldset>
        )
      }
      values={
        <table className={chartFallbackStyles} data-testid={`${testId}-values`}>
          <caption>{part.title}</caption>
          <thead>
            <tr>
              <th scope="col">{CHART_TEXT.tableLabel}</th>
              <th scope="col">{revealed ? DRAW_TEXT.actual : DRAW_TEXT.given}</th>
              {revealed ? <th scope="col">{CHART_TEXT.tableEstimate}</th> : null}
            </tr>
          </thead>
          <tbody>
            {rows.map((category, at) => (
              <tr key={`${category}-${at}`} data-testid={`${testId}-row-${at}`}>
                <th scope="row">{category}</th>
                <td>{view.shown[at] ?? ''}</td>
                {revealed ? <td>{estimates[at] ?? ''}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
};
