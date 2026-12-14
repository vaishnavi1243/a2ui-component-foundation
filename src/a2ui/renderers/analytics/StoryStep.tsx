import { StoryStepPart } from '../../../renderer/story/StoryStepPart';
import { type StoryNote } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context, buildChild }) => {
  const notes = props.notes as StoryNote[] | undefined;
  const childIds = (props.children ?? []) as string[];
  return (
    <StoryStepPart
      headline={String(props.headline ?? '')}
      caption={String(props.caption ?? '')}
      notes={notes}
      testId={testIdOf(context.componentModel.id)}
    >
      {childIds.map((childId) => (
        <div key={childId}>{buildChild(childId)}</div>
      ))}
    </StoryStepPart>
  );
};
