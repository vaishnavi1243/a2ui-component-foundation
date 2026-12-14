import { Alert, AlertTone } from '../../primitives';
import { useMemo } from 'react';
import {
  chartCanvasStyles,
  chartFallbackStyles,
  chartStyles,
  chartTitleStyles,
  chartUnitStyles,
} from '../components/styles';
import type { VegaLiteChartComponent } from '../types';
import { buildVegaLiteSpec } from './buildVegaLiteSpec';
import { useVegaLite, VegaLiteStatus } from './useVegaLite';

export const VEGA_UNAVAILABLE_TEXT = 'This chart cannot be drawn. Its values are listed below.';

/**
 * An analytical chart drawn by Vega-Lite from a closed description. The specification is built here
 * from the validated description (see buildVegaLiteSpec), so a chart that cannot be drawn is refused
 * with a visible note, never half drawn. The exact values are always in a table beside the drawing
 * (read by assistive technology; shown to everyone when the drawing is unavailable), because the
 * drawing places marks from numeric copies and the table keeps the exact strings.
 */
export const VegaLiteChartPart = ({
  part,
  testId,
  unavailableText = VEGA_UNAVAILABLE_TEXT,
}: {
  part: VegaLiteChartComponent;
  testId: string;
  unavailableText?: string;
}) => {
  const built = useMemo(() => buildVegaLiteSpec(part), [part]);
  const { host, status } = useVegaLite(built.ok ? built.spec : null);
  const unavailable = !built.ok || status === VegaLiteStatus.Failed;
  const columns = [
    part.encoding.x,
    part.encoding.y,
    ...(part.encoding.color ? [part.encoding.color] : []),
  ];
  return (
    <figure
      className={chartStyles}
      data-testid={testId}
      data-status={built.ok ? status : 'refused'}
    >
      <figcaption className={chartTitleStyles}>
        {part.title} <span className={chartUnitStyles}>({part.unit})</span>
      </figcaption>
      {unavailable ? (
        <Alert tone={AlertTone.Warning} testId={`${testId}-unavailable`}>
          {unavailableText}
        </Alert>
      ) : (
        <div
          ref={host}
          className={chartCanvasStyles}
          data-testid={`${testId}-canvas`}
          aria-hidden="true"
        />
      )}
      <table
        className={unavailable ? undefined : chartFallbackStyles}
        data-testid={`${testId}-values`}
      >
        <caption>{part.description ?? part.title}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.field} scope="col">
                {column.title ?? column.field}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {part.data.map((row, index) => (
            <tr key={index} data-testid={`${testId}-row-${index}`}>
              {columns.map((column) => (
                <td key={column.field}>{row[column.field]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};
