import { cn } from '../../../primitives';
import { childKey, toChildRefs } from '../childRefs';
import { type Render, testIdOf } from '../shared';
import { ALIGN_STYLES, JUSTIFY_STYLES, rowStyles } from './basic.styles';

/** Row: children side by side, wrapping when they do not fit. */
export const render: Render = ({ props, context, buildChild }) => (
  <div
    className={cn(
      rowStyles,
      typeof props.justify === 'string' && JUSTIFY_STYLES[props.justify],
      typeof props.align === 'string' && ALIGN_STYLES[props.align],
    )}
    data-testid={testIdOf(context.componentModel.id)}
  >
    {toChildRefs(props.children).map((ref) => (
      <div key={childKey(ref)}>{buildChild(ref.id, ref.basePath)}</div>
    ))}
  </div>
);
