import { useEffect, useState } from 'react';
import { writeBack } from '../setters';

/**
 * The value of an input component that may be bound to the data model. It follows the bound value when the model
 * changes, and a change by the user is written back through the SDK's setter (when the property is bound) and kept
 * locally either way, so an input with a literal value still responds to typing.
 */
export const useBoundValue = <T>(
  bound: T,
  props: unknown,
  name: string,
): readonly [T, (next: T) => void] => {
  const [value, setValue] = useState<T>(bound);
  const signature = JSON.stringify(bound);
  useEffect(() => {
    setValue(bound);
    // `signature` stands for the value's content: an array rebuilt with the same items must not reset the input.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);
  const update = (next: T) => {
    setValue(next);
    writeBack(props, name, next);
  };
  return [value, update] as const;
};
