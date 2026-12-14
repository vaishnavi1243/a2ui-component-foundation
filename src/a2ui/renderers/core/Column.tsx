import { columnStyles } from '../../styles';
import { type Render } from '../shared';

export const render: Render = ({ props, buildChild }) => (
  <div className={columnStyles} data-testid="a2ui-column">
    {((props.children ?? []) as string[]).map((childId) => (
      <div key={childId}>{buildChild(childId)}</div>
    ))}
  </div>
);
