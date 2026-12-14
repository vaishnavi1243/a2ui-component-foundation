/**
 * Reads what each component accepts out of a catalogue document, in a shape a reference page or the playground can
 * list. Pure (no Node or browser APIs), so the generated docs and the playground share it.
 */
type Schema = Record<string, unknown>;

export interface PropRow {
  name: string;
  required: boolean;
  type: string;
}

const HIDDEN_PROPS = new Set(['component', 'id']);

const isSchema = (value: unknown): value is Schema =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A short, readable name for a property's schema. */
export const describeType = (schema: unknown): string => {
  if (!isSchema(schema)) return 'any';
  if (typeof schema.$ref === 'string') return schema.$ref.split('/').pop() ?? 'any';
  if ('const' in schema) return JSON.stringify(schema.const);
  if (Array.isArray(schema.enum))
    return schema.enum.map((value) => JSON.stringify(value)).join(' or ');
  if (schema.type === 'array') return `list of ${describeType(schema.items)}`;
  if (schema.type === 'object' && isSchema(schema.properties)) return 'object';
  return typeof schema.type === 'string' ? schema.type : 'any';
};

/** The properties of one component's schema, in catalogue order, without the `component` and `id` keys. */
export const propRows = (schema: unknown): PropRow[] => {
  if (!isSchema(schema) || !isSchema(schema.properties)) return [];
  const required = new Set(Array.isArray(schema.required) ? schema.required : []);
  return Object.entries(schema.properties)
    .filter(([name]) => !HIDDEN_PROPS.has(name))
    .map(([name, definition]) => ({
      name,
      required: required.has(name),
      type: describeType(definition),
    }));
};
