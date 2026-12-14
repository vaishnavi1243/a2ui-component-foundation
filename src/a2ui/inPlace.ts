/**
 * Turns the A2UI messages of a NEW answer into updates of a surface that is already open, so the
 * screen changes in place instead of being replaced. The new answer arrived through the ordinary
 * governed path and was validated before it was stored; this only re-addresses its one
 * `createSurface` (components and data model) to the open surface's id.
 */

export type A2uiMessage = Record<string, unknown>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * The messages that make `surfaceId` look like the new answer: its data model replaced whole, then
 * its components replaced (the root among them). Null when the answer is not exactly one
 * `createSurface` with components and a data model, so the caller falls back to a fresh surface.
 */
export const answerAsUpdate = (
  messages: readonly unknown[],
  surfaceId: string,
): A2uiMessage[] | null => {
  const [only] = messages;
  if (messages.length !== 1 || !isRecord(only) || !isRecord(only.createSurface)) return null;
  const { version, createSurface } = only;
  const { components, dataModel, catalogId } = createSurface;
  if (!Array.isArray(components) || !isRecord(dataModel) || typeof catalogId !== 'string') {
    return null;
  }
  return [
    { version, updateDataModel: { surfaceId, path: '/', value: dataModel } },
    { version, updateComponents: { surfaceId, components } },
  ];
};

const componentIdsOf = (messages: readonly unknown[]): string[] | null => {
  const [only] = messages;
  if (messages.length !== 1 || !isRecord(only) || !isRecord(only.createSurface)) return null;
  const { components } = only.createSurface;
  if (!Array.isArray(components)) return null;
  const ids = components.map((component) => (isRecord(component) ? component.id : undefined));
  return ids.every((id): id is string => typeof id === 'string') ? ids : null;
};

/**
 * True when the new answer has exactly the components the open surface already has, so replacing
 * their definitions and data leaves nothing unreachable. The strict integrity check refuses an
 * update that would orphan a component (A2UI has no way to delete one), so any other change
 * must rebuild the surface instead.
 */
export const canUpdateInPlace = (open: readonly unknown[], next: readonly unknown[]): boolean => {
  const before = componentIdsOf(open);
  const after = componentIdsOf(next);
  if (before === null || after === null || before.length !== after.length) return false;
  const known = new Set(before);
  return after.every((id) => known.has(id));
};
