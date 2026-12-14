import { cn } from '../../../primitives';
import { childKey, toChildRefs } from '../childRefs';
import { type Render, testIdOf } from '../shared';
import { ALIGN_STYLES, horizontalListStyles, verticalListStyles } from './basic.styles';

/** List: children in a row (scrolling sideways) or a column, from a fixed list or a data-bound template. */
export const render: Render = ({ props, context, buildChild }) => {
  const horizontal = props.direction === 'horizontal';
  return (
    <ul
      className={cn(
        horizontal ? horizontalListStyles : verticalListStyles,
        typeof props.align === 'string' && ALIGN_STYLES[props.align],
        'm-0 list-none p-0',
      )}
      data-testid={testIdOf(context.componentModel.id)}
    >
      {toChildRefs(props.children).map((ref) => (
        <li key={childKey(ref)} className={horizontal ? 'shrink-0' : undefined}>
          {buildChild(ref.id, ref.basePath)}
        </li>
      ))}
    </ul>
  );
};
