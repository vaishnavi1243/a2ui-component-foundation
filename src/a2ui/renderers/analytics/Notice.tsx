import { NoticePart } from '../../../renderer/components/surfaceParts';
import { ComponentType, NoticeTone } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

type NoticeToneName = 'INFO' | 'WARNING' | 'ERROR';
const NOTICE_TONE_BY_VALUE: Record<NoticeToneName, NoticeTone> = {
  INFO: NoticeTone.Info,
  WARNING: NoticeTone.Warning,
  ERROR: NoticeTone.Error,
};

export const render: Render = ({ props, context }) => (
  <NoticePart
    part={{
      id: context.componentModel.id,
      type: ComponentType.Notice,
      tone: NOTICE_TONE_BY_VALUE[props.tone as NoticeToneName],
      text: String(props.text ?? ''),
    }}
    testId={testIdOf(context.componentModel.id)}
  />
);
