import { safeUrl } from '../safeUrl';
import { type Render, testIdOf } from '../shared';
import { mediaPlaceholderStyles, videoStyles } from './basic.styles';

const UNAVAILABLE_TEXT = 'Video unavailable';

/** Video: native controls over an http(s) or relative URL, with an optional poster image. */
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
    // oxlint-disable-next-line jsx-a11y/media-has-caption -- an A2UI media component carries no caption track
    <video
      className={videoStyles}
      src={url}
      poster={safeUrl(props.posterUrl, true) ?? undefined}
      controls
      preload="metadata"
      data-testid={testId}
    />
  );
};
