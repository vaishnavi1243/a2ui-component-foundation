import { safeUrl } from '../safeUrl';
import { type Render, testIdOf } from '../shared';
import { audioStyles, captionStyles, mediaPlaceholderStyles } from './basic.styles';

const UNAVAILABLE_TEXT = 'Audio unavailable';

/** AudioPlayer: native controls over an http(s) or relative URL, with an optional description above. */
export const render: Render = ({ props, context }) => {
  const testId = testIdOf(context.componentModel.id);
  const url = safeUrl(props.url);
  if (!url) {
    return (
      <div className={mediaPlaceholderStyles} data-testid={testId}>
        {UNAVAILABLE_TEXT}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1" data-testid={testId}>
      {typeof props.description === 'string' ? (
        <span className={captionStyles}>{props.description}</span>
      ) : null}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- an A2UI media component carries no caption track */}
      <audio
        className={audioStyles}
        src={url}
        controls
        preload="metadata"
        data-testid={`${testId}-audio`}
      />
    </div>
  );
};
