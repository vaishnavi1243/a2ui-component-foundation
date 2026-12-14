import { useId } from 'react';
import { type Render, testIdOf } from '../shared';
import { fieldStyles, labelStyles, sliderStyles, sliderValueStyles } from './basic.styles';
import { useBoundValue } from './useBoundValue';

const DEFAULT_MIN = 0;

/** Slider: a number between `min` and `max` (in `steps` equal steps when given); the value writes back when it moves. */
export const render: Render = ({ props, context }) => {
  const min = typeof props.min === 'number' ? props.min : DEFAULT_MIN;
  const max = typeof props.max === 'number' ? props.max : min;
  const [value, setValue] = useBoundValue(
    typeof props.value === 'number' ? props.value : min,
    props,
    'value',
  );
  const id = useId();
  const testId = testIdOf(context.componentModel.id);
  const steps = typeof props.steps === 'number' && props.steps > 0 ? props.steps : null;
  return (
    <div className={fieldStyles} data-testid={testId}>
      <div className="flex items-baseline justify-between gap-3">
        {typeof props.label === 'string' ? (
          <label htmlFor={id} className={labelStyles}>
            {props.label}
          </label>
        ) : null}
        <span className={sliderValueStyles} data-testid={`${testId}-value`}>
          {value}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className={sliderStyles}
        min={min}
        max={max}
        step={steps ? (max - min) / steps : 'any'}
        value={value}
        onChange={(event) => setValue(Number(event.target.value))}
        data-testid={`${testId}-input`}
      />
    </div>
  );
};
