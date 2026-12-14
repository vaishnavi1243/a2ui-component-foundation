/**
 * Writes a value back through the SDK's generated setter for a bound property (`value` has `setValue`). A property
 * that is a literal has no setter; the write is then a no-op and the component keeps the value locally.
 */
export const writeBack = (props: unknown, name: string, value: unknown): void => {
  if (typeof props !== 'object' || props === null) return;
  const setter = (props as Record<string, unknown>)[
    `set${name[0]?.toUpperCase() ?? ''}${name.slice(1)}`
  ];
  if (typeof setter === 'function') setter(value);
};
