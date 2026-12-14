import { Alert, AlertTone } from '../../primitives';
import {
  chartStyles,
  chartTitleStyles,
  flourishCreditStyles,
  flourishFrameStyles,
} from '../components/styles';
import type { FlourishChartComponent } from '../types';
import {
  FLOURISH_CREDIT_TEXT,
  FLOURISH_FRAME_HEIGHT,
  FLOURISH_HOME_URL,
  FLOURISH_UNAVAILABLE_TEXT,
  flourishEmbed,
} from './flourishEmbed';
import { FlourishStatus, useFlourishFrame } from './useFlourishFrame';

/**
 * A published Flourish visualization, embedded by its numeric id from the one fixed Flourish host.
 * The frame is sandboxed (scripts and its own origin only: no top navigation, forms or downloads) and
 * sends no referrer. A reference that cannot be embedded, or a frame that does not load in time,
 * shows a visible note instead of an empty box. Flourish's terms ask for a visible credit under an
 * iframe embed, which is always shown. The visualization's data lives in Flourish: this component sends none.
 */
export const FlourishChartPart = ({
  part,
  testId,
  unavailableText = FLOURISH_UNAVAILABLE_TEXT,
}: {
  part: FlourishChartComponent;
  testId: string;
  unavailableText?: string;
}) => {
  const embed = flourishEmbed(part.visualizationId, part.template);
  const { status, onLoad } = useFlourishFrame(embed.ok ? embed.src : null);
  const failed = !embed.ok || status === FlourishStatus.Unavailable;
  return (
    <figure
      className={chartStyles}
      data-testid={testId}
      data-status={embed.ok ? status : 'refused'}
    >
      <figcaption className={chartTitleStyles}>{part.title}</figcaption>
      {failed ? (
        <Alert tone={AlertTone.Warning} testId={`${testId}-unavailable`}>
          {unavailableText}
        </Alert>
      ) : (
        embed.ok && (
          <iframe
            className={flourishFrameStyles}
            title={part.description ?? part.title}
            src={embed.src}
            height={FLOURISH_FRAME_HEIGHT}
            sandbox="allow-scripts allow-same-origin allow-popups"
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={onLoad}
            data-testid={`${testId}-frame`}
          />
        )
      )}
      <p className={flourishCreditStyles} data-testid={`${testId}-credit`}>
        <a href={FLOURISH_HOME_URL} target="_blank" rel="noopener noreferrer">
          {FLOURISH_CREDIT_TEXT}
        </a>
      </p>
    </figure>
  );
};
