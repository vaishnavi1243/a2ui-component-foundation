import { cn } from '../../../primitives';
import { columnStyles } from '../../styles';
import { childKey, toChildRefs } from '../childRefs';
import { type Render } from '../shared';
import { ALIGN_STYLES, JUSTIFY_STYLES } from './basic.styles';

/** Column: children stacked top to bottom. `justify` and `align` are the Basic Catalog's optional layout hints. */
export const render: Render = ({ props, buildChild }) => (
  <div
    className={cn(
      columnStyles,
      typeof props.justify === 'string' && JUSTIFY_STYLES[props.justify],
      typeof props.align === 'string' && ALIGN_STYLES[props.align],
    )}
    data-testid="a2ui-column"
  >
    {toChildRefs(props.children).map((ref) => (
      <div key={childKey(ref)}>{buildChild(ref.id, ref.basePath)}</div>
    ))}
  </div>
);
