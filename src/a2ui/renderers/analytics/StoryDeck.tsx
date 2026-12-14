import { StoryDeckPart } from '../../../renderer/story/StoryDeckPart';
import { StoryMode } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

/** A story: its steps are StoryStep components, built as children and paged (or scrolled) by the part. */
export const render: Render = ({ props, context, buildChild }) => {
  const stepIds = (props.steps ?? []) as string[];
  const mode = props.mode === StoryMode.Scroll ? StoryMode.Scroll : StoryMode.Click;
  return (
    <StoryDeckPart
      title={String(props.title ?? '')}
      mode={mode}
      steps={stepIds.map((stepId) => buildChild(stepId))}
      testId={testIdOf(context.componentModel.id)}
    />
  );
};
