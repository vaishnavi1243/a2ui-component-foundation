import { type Render, testIdOf } from '../shared';
import { dividerHorizontalStyles, dividerVerticalStyles } from './basic.styles';

/** Divider: a thin rule, horizontal by default. */
export const render: Render = ({ props, context }) => {
  const vertical = props.axis === 'vertical';
  return (
    <hr
      className={vertical ? dividerVerticalStyles : dividerHorizontalStyles}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      data-testid={testIdOf(context.componentModel.id)}
    />
  );
};
