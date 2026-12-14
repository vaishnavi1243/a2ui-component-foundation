/** A reference to a child component, as the SDK's binder resolves it: an id, plus the data path it is drawn at. */
export interface ChildRef {
  id: string;
  basePath?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One child reference from either shape the SDK produces (a bare id, or `{ id, basePath }`); null for anything else. */
export const toChildRef = (value: unknown): ChildRef | null => {
  if (typeof value === 'string') return { id: value };
  if (isRecord(value) && typeof value.id === 'string') {
    return typeof value.basePath === 'string'
      ? { id: value.id, basePath: value.basePath }
      : { id: value.id };
  }
  return null;
};

/** A child list (explicit ids or a resolved template) as references; entries that are not children are dropped. */
export const toChildRefs = (value: unknown): ChildRef[] =>
  Array.isArray(value)
    ? value.flatMap((entry) => {
        const ref = toChildRef(entry);
        return ref ? [ref] : [];
      })
    : [];

/** A stable React key for a child reference (the same id can appear at several data paths in a template). */
export const childKey = (ref: ChildRef): string => `${ref.id}@${ref.basePath ?? ''}`;
