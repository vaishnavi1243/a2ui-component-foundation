/**
 * Renders the files derived from the theme schema: `schema/theme.schema.json` (for editors and validators) and one
 * example theme per built-in preset in `examples/themes/`. `acme.theme.json` there is hand-kept: it was exported
 * from the playground and is what the consumer example applies. `tests/themeFiles.test.ts` fails when a committed
 * file differs from this output, and rewrites them with `pnpm theme:files`.
 */
import {
  BUILT_IN_THEMES,
  BASE_FONT_SIZES,
  COMPONENT_STYLE_SCHEMA,
  SCALING_STEPS,
  StyleKind,
  THEME_SCHEMA_VERSION,
  Appearance,
  BodyWeight,
  ColorRole,
  FontFamilyKey,
  HeadingScale,
  HeadingWeight,
  LineHeightStep,
  PanelBackground,
  RadiusStep,
  serializeThemeConfig,
} from '../src/theme/config';

const values = (enumeration: Record<string, string>) => Object.values(enumeration);
const HEX = { type: 'string', pattern: '^#[0-9a-fA-F]{6}$' };

const componentProperties = Object.fromEntries(
  Object.entries(COMPONENT_STYLE_SCHEMA).map(([component, props]) => [
    component,
    {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(
        props.map((prop) => [
          prop.key,
          prop.kind === StyleKind.Select
            ? { enum: (prop.options ?? []).map((option) => option.value), description: prop.label }
            : prop.kind === StyleKind.Toggle
              ? { enum: ['true', 'false'], description: prop.label }
              : { type: 'string', description: prop.label },
        ]),
      ),
    },
  ]),
);

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://a2ui-component-foundation/theme.schema.json',
  title: 'A2UI component foundation theme',
  type: 'object',
  additionalProperties: false,
  required: ['version'],
  properties: {
    version: { const: THEME_SCHEMA_VERSION },
    name: { type: 'string', maxLength: 80 },
    appearance: { enum: values(Appearance) },
    accent: HEX,
    neutral: HEX,
    colors: {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(
        ['light', 'dark'].map((mode) => [
          mode,
          {
            type: 'object',
            additionalProperties: false,
            properties: Object.fromEntries(values(ColorRole).map((role) => [role, HEX])),
          },
        ]),
      ),
    },
    radius: { enum: values(RadiusStep) },
    scaling: { enum: [...SCALING_STEPS] },
    panelBackground: { enum: values(PanelBackground) },
    typography: {
      type: 'object',
      additionalProperties: false,
      properties: {
        fontFamily: { enum: values(FontFamilyKey) },
        baseSize: { enum: [...BASE_FONT_SIZES] },
        headingScale: { enum: values(HeadingScale) },
        bodyWeight: { enum: values(BodyWeight) },
        headingWeight: { enum: values(HeadingWeight) },
        lineHeight: { enum: values(LineHeightStep) },
      },
    },
    tokens: {
      type: 'object',
      description: 'Raw design-token overrides, applied last.',
      propertyNames: { pattern: '^--[a-z][a-z0-9-]*$' },
      additionalProperties: { type: 'string', maxLength: 200 },
    },
    components: {
      type: 'object',
      additionalProperties: false,
      properties: componentProperties,
    },
  },
};

/** Every generated file, by path relative to the repository root. */
export const renderThemeFiles = (): Record<string, string> => ({
  'schema/theme.schema.json': `${JSON.stringify(schema, null, 2)}\n`,
  ...Object.fromEntries(
    BUILT_IN_THEMES.map((theme) => [
      `examples/themes/${theme.name.toLowerCase()}.theme.json`,
      serializeThemeConfig(theme),
    ]),
  ),
});
