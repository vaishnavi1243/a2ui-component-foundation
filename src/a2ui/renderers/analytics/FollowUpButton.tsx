import { Button, ButtonVariant } from '../../../primitives';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => (
  <Button
    variant={ButtonVariant.Outline}
    onClick={() => void props.action()}
    testId={testIdOf(context.componentModel.id)}
  >
    {String(props.label ?? '')}
  </Button>
);
