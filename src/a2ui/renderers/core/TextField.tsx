import { useId } from 'react';
import { type Render, testIdOf } from '../shared';
import { fieldStyles, inputStyles, labelStyles } from './basic.styles';
import { useBoundValue } from './useBoundValue';

const INPUT_TYPES: Record<string, string> = {
  shortText: 'text',
  number: 'number',
  obscured: 'password',
};
const LONG_TEXT_ROWS = 4;

/** TextField: a labelled input (short text, long text, number or obscured); typing writes back to the bound value. */
export const render: Render = ({ props, context }) => {
  const [value, setValue] = useBoundValue(String(props.value ?? ''), props, 'value');
  const id = useId();
  const testId = testIdOf(context.componentModel.id);
  const placeholder = typeof props.placeholder === 'string' ? props.placeholder : undefined;
  const variant = typeof props.variant === 'string' ? props.variant : 'shortText';
  return (
    <div className={fieldStyles} data-testid={testId}>
      <label htmlFor={id} className={labelStyles}>
        {String(props.label ?? '')}
      </label>
      {variant === 'longText' ? (
        <textarea
          id={id}
          rows={LONG_TEXT_ROWS}
          className={inputStyles}
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          data-testid={`${testId}-input`}
        />
      ) : (
        <input
          id={id}
          type={INPUT_TYPES[variant] ?? 'text'}
          className={inputStyles}
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          data-testid={`${testId}-input`}
        />
      )}
    </div>
  );
};
