import { Card } from '../../../primitives';
import { toChildRef } from '../childRefs';
import { type Render, testIdOf } from '../shared';

/** Card: a bordered surface around one child. */
export const render: Render = ({ props, context, buildChild }) => {
  const child = toChildRef(props.child);
  return (
    <Card testId={testIdOf(context.componentModel.id)}>
      {child ? buildChild(child.id, child.basePath) : null}
    </Card>
  );
};
