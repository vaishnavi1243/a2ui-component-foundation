import { TextPart } from '../../../renderer/components/surfaceParts';
import { ComponentType } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';
import { captionStyles } from './basic.styles';

/** Text: `variant: caption` is the Basic Catalog's smaller, muted style; the default is the body style. */
export const render: Render = ({ props, context }) => {
  const text = (
    <TextPart
      part={{
        id: context.componentModel.id,
        type: ComponentType.Text,
        text: String(props.text ?? ''),
      }}
      testId={testIdOf(context.componentModel.id)}
    />
  );
  return props.variant === 'caption' ? <div className={captionStyles}>{text}</div> : text;
};
