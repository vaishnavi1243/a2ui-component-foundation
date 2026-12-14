import { TextPart } from '../../../renderer/components/surfaceParts';
import { ComponentType } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => (
  <TextPart
    part={{
      id: context.componentModel.id,
      type: ComponentType.Text,
      text: String(props.text ?? ''),
    }}
    testId={testIdOf(context.componentModel.id)}
  />
);
