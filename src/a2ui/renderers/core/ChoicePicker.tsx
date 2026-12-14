import { useId, useState } from 'react';
import { cn } from '../../../primitives';
import { type Render, testIdOf } from '../shared';
import {
  checkInputStyles,
  checkRowStyles,
  chipGroupStyles,
  chipSelectedStyles,
  chipStyles,
  choiceGroupStyles,
  fieldStyles,
  inputStyles,
  labelStyles,
} from './basic.styles';
import { useBoundValue } from './useBoundValue';

interface Option {
  label: string;
  value: string;
}

const toOptions = (value: unknown): Option[] =>
  Array.isArray(value)
    ? value.flatMap((entry): Option[] => {
        if (typeof entry !== 'object' || entry === null) return [];
        const { label, value: optionValue } = entry as Record<string, unknown>;
        return typeof optionValue === 'string'
          ? [{ label: typeof label === 'string' ? label : optionValue, value: optionValue }]
          : [];
      })
    : [];

const toStrings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];

const FILTER_PLACEHOLDER = 'Filter';

/**
 * ChoicePicker: pick one option (`mutuallyExclusive`) or several (`multipleSelection`), shown as a checkbox/radio
 * list or as chips, optionally filterable. The selection is a list of option values and writes back to the bound value.
 */
export const render: Render = ({ props, context }) => {
  const [selected, setSelected] = useBoundValue(toStrings(props.value), props, 'value');
  const [filter, setFilter] = useState('');
  const groupId = useId();
  const testId = testIdOf(context.componentModel.id);
  const single = props.variant !== 'multipleSelection';
  const chips = props.displayStyle === 'chips';
  const options = toOptions(props.options).filter((option) =>
    props.filterable === true ? option.label.toLowerCase().includes(filter.toLowerCase()) : true,
  );
  const choose = (value: string) => {
    if (single) return setSelected([value]);
    return setSelected(
      selected.includes(value) ? selected.filter((entry) => entry !== value) : [...selected, value],
    );
  };
  return (
    <div className={fieldStyles} data-testid={testId} role={single ? 'radiogroup' : 'group'}>
      {typeof props.label === 'string' ? <span className={labelStyles}>{props.label}</span> : null}
      {props.filterable === true ? (
        <input
          type="search"
          className={inputStyles}
          placeholder={FILTER_PLACEHOLDER}
          aria-label={FILTER_PLACEHOLDER}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          data-testid={`${testId}-filter`}
        />
      ) : null}
      <div className={chips ? chipGroupStyles : choiceGroupStyles}>
        {options.map((option, index) => {
          const isSelected = selected.includes(option.value);
          const optionId = `${groupId}-${index}`;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={chips ? cn(chipStyles, isSelected && chipSelectedStyles) : checkRowStyles}
              data-testid={`${testId}-option-${option.value}`}
            >
              <input
                id={optionId}
                type={single ? 'radio' : 'checkbox'}
                name={groupId}
                className={chips ? 'sr-only' : checkInputStyles}
                checked={isSelected}
                onChange={() => choose(option.value)}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </div>
  );
};
