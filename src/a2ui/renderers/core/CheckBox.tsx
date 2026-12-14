import { useId } from 'react';
import { type Render, testIdOf } from '../shared';
import { checkInputStyles, checkRowStyles } from './basic.styles';
import { useBoundValue } from './useBoundValue';

/** CheckBox: a labelled boolean; toggling writes back to the bound value. */
export const render: Render = ({ props, context }) => {
  const [checked, setChecked] = useBoundValue(props.value === true, props, 'value');
  const id = useId();
  const testId = testIdOf(context.componentModel.id);
  return (
    <div className={checkRowStyles} data-testid={testId}>
      <input
        id={id}
        type="checkbox"
        className={checkInputStyles}
        checked={checked}
        onChange={(event) => setChecked(event.target.checked)}
        data-testid={`${testId}-input`}
      />
      <label htmlFor={id}>{String(props.label ?? '')}</label>
    </div>
  );
};
