import { useId } from 'react';
import { type Render, testIdOf } from '../shared';
import { fieldStyles, inputStyles, labelStyles } from './basic.styles';
import { useBoundValue } from './useBoundValue';

/** The native input type for the parts the component enables: date and time, time only, or (the default) date only. */
const inputTypeOf = (enableDate: boolean, enableTime: boolean): string => {
  if (enableDate && enableTime) return 'datetime-local';
  if (enableTime) return 'time';
  return 'date';
};

const optionalString = (value: unknown): string | undefined =>
  typeof value === 'string' && value !== '' ? value : undefined;

/**
 * DateTimeInput: a date, a time or both, as the browser's native control. The value is the control's own text
 * (`2026-12-14`, `09:30`, `2026-12-14T09:30`), written back to the bound value when it changes.
 */
export const render: Render = ({ props, context }) => {
  const [value, setValue] = useBoundValue(String(props.value ?? ''), props, 'value');
  const id = useId();
  const testId = testIdOf(context.componentModel.id);
  return (
    <div className={fieldStyles} data-testid={testId}>
      {typeof props.label === 'string' ? (
        <label htmlFor={id} className={labelStyles}>
          {props.label}
        </label>
      ) : null}
      <input
        id={id}
        type={inputTypeOf(props.enableDate === true, props.enableTime === true)}
        className={inputStyles}
        min={optionalString(props.min)}
        max={optionalString(props.max)}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        data-testid={`${testId}-input`}
      />
    </div>
  );
};
