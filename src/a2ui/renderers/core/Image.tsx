import { cn } from '../../../primitives';
import { safeUrl } from '../safeUrl';
import { type Render, testIdOf } from '../shared';
import { IMAGE_FIT_STYLES, IMAGE_VARIANT_STYLES, mediaPlaceholderStyles } from './basic.styles';

const UNAVAILABLE_TEXT = 'Image unavailable';
const DEFAULT_VARIANT = 'mediumFeature';
const DEFAULT_FIT = 'fill';

/** Image: an http(s) or relative URL (or a `data:image/`), sized by `variant`, fitted by `fit`. Unsafe URLs show a placeholder. */
export const render: Render = ({ props, context }) => {
  const testId = testIdOf(context.componentModel.id);
  const url = safeUrl(props.url, true);
  if (!url) {
    return (
      <div className={mediaPlaceholderStyles} data-testid={testId}>
        {UNAVAILABLE_TEXT}
      </div>
    );
  }
  const variant = typeof props.variant === 'string' ? props.variant : DEFAULT_VARIANT;
  const fit = typeof props.fit === 'string' ? props.fit : DEFAULT_FIT;
  return (
    <img
      src={url}
      alt={typeof props.description === 'string' ? props.description : ''}
      loading="lazy"
      className={cn(IMAGE_VARIANT_STYLES[variant], IMAGE_FIT_STYLES[fit])}
      data-testid={testId}
    />
  );
};
