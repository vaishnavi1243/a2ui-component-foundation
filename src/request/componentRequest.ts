import { z } from 'zod';

/**
 * The component request: what a host app sends when no catalogue component fits a question. It is data only (no
 * code, no styling) and it is validated before it is stored. `schema/component-request.schema.json` is the same
 * contract for non-TypeScript callers (the catalogue service validates with it); a test keeps the two aligned.
 */
export enum RequestStatus {
  Submitted = 'SUBMITTED',
  InReview = 'IN_REVIEW',
  Building = 'BUILDING',
  Released = 'RELEASED',
  Rejected = 'REJECTED',
}
export enum RequestKind {
  Chart = 'CHART',
  Kpi = 'KPI',
  Table = 'TABLE',
  Layout = 'LAYOUT',
  Input = 'INPUT',
  Other = 'OTHER',
}
export enum DataShape {
  CategoryValue = 'CATEGORY_VALUE',
  TimeSeries = 'TIME_SERIES',
  OrderedStages = 'ORDERED_STAGES',
  Flow = 'FLOW',
  Hierarchy = 'HIERARCHY',
  Matrix = 'MATRIX',
  SingleValue = 'SINGLE_VALUE',
  Other = 'OTHER',
}
export enum FieldType {
  String = 'string',
  Number = 'number',
  Date = 'date',
  Boolean = 'boolean',
}
export enum FieldRole {
  Category = 'category',
  Value = 'value',
  Series = 'series',
  Target = 'target',
  Label = 'label',
}
export enum RequestedInteraction {
  HoverDetail = 'HOVER_DETAIL',
  Drill = 'DRILL',
  Filter = 'FILTER',
  Select = 'SELECT',
  None = 'NONE',
}

const FREE_TEXT_LIMIT = 500;
const STORY_LIMIT = 300;
const SAMPLE_VALUE_LIMIT = 200;
const MAX_FIELDS = 12;
const MAX_SAMPLE_ROWS = 20;
const MAX_TRIED = 20;
const MAX_ROWS_CEILING = 1000;
const REQUEST_ID = /^cr_[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{4}$/;
const COMPONENT_NAME = /^[A-Z][A-Za-z0-9]{2,39}$/;
const TRIED_NAME = /^[A-Z][A-Za-z0-9]{1,39}$/;
const FIELD_NAME = /^[a-z][A-Za-z0-9]{0,39}$/;

const fieldSchema = z
  .object({
    name: z.string().regex(FIELD_NAME),
    type: z.nativeEnum(FieldType),
    role: z.nativeEnum(FieldRole),
    unit: z.string().max(40).optional(),
  })
  .strict();

const sampleRowSchema = z.record(
  z.union([z.string().max(SAMPLE_VALUE_LIMIT), z.number(), z.boolean()]),
);

export const componentRequestSchema = z
  .object({
    requestId: z.string().regex(REQUEST_ID),
    status: z.nativeEnum(RequestStatus),
    kind: z.nativeEnum(RequestKind),
    name: z.string().regex(COMPONENT_NAME),
    question: z.string().min(1).max(FREE_TEXT_LIMIT),
    gap: z
      .object({
        triedComponents: z.array(z.string().regex(TRIED_NAME)).min(1).max(MAX_TRIED),
        whyNotEnough: z.string().min(1).max(FREE_TEXT_LIMIT),
      })
      .strict(),
    data: z
      .object({
        shape: z.nativeEnum(DataShape),
        fields: z.array(fieldSchema).min(1).max(MAX_FIELDS),
        sample: z.array(sampleRowSchema).min(1).max(MAX_SAMPLE_ROWS),
        maxRows: z.number().int().min(1).max(MAX_ROWS_CEILING).optional(),
      })
      .strict(),
    interactions: z.array(z.nativeEnum(RequestedInteraction)).max(5).optional(),
    businessStory: z.string().min(1).max(STORY_LIMIT),
    requestedBy: z
      .object({ userId: z.string().min(1).max(100), app: z.string().min(1).max(100) })
      .strict(),
    createdAt: z.string().datetime({ offset: true }),
  })
  .strict()
  .superRefine((request, context) => {
    const names = request.data.fields.map((field) => field.name);
    if (new Set(names).size !== names.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['data', 'fields'],
        message: 'Field names must be unique.',
      });
    }
    request.data.sample.forEach((row, index) => {
      const stray = Object.keys(row).find((key) => !names.includes(key));
      if (stray !== undefined) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['data', 'sample', index, stray],
          message: 'A sample row may only use the declared fields.',
        });
      }
    });
    const interactions = request.interactions ?? [];
    if (new Set(interactions).size !== interactions.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['interactions'],
        message: 'Interactions must be unique.',
      });
    }
    if (new Set(request.gap.triedComponents).size !== request.gap.triedComponents.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gap', 'triedComponents'],
        message: 'Tried components must be unique.',
      });
    }
  });

export type ComponentRequest = z.infer<typeof componentRequestSchema>;

export type RequestCheck =
  { valid: true; request: ComponentRequest } | { valid: false; errors: string[] };

/** Checks a value against the request contract; the errors name the path and the problem, never echo free text. */
export const validateComponentRequest = (value: unknown): RequestCheck => {
  const parsed = componentRequestSchema.safeParse(value);
  if (parsed.success) return { valid: true, request: parsed.data };
  return {
    valid: false,
    errors: parsed.error.issues.map(
      (issue) => `${issue.path.join('.') || '(request)'}: ${issue.message}`,
    ),
  };
};
