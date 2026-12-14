import { Button, ButtonVariant } from '../../../primitives';
import { toChildRef } from '../childRefs';
import { type Render, testIdOf } from '../shared';

const VARIANTS: Record<string, ButtonVariant> = {
  primary: ButtonVariant.Default,
  default: ButtonVariant.Outline,
  borderless: ButtonVariant.Ghost,
};

/** Button: a child (usually Text) inside a button; the click runs the component's `action`. */
export const render: Render = ({ props, context, buildChild }) => {
  const child = toChildRef(props.child);
  const variant = typeof props.variant === 'string' ? props.variant : 'default';
  return (
    <Button
      variant={VARIANTS[variant] ?? ButtonVariant.Outline}
      onClick={() => void props.action()}
      testId={testIdOf(context.componentModel.id)}
    >
      {child ? buildChild(child.id, child.basePath) : null}
    </Button>
  );
};
