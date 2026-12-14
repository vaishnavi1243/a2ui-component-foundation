import { isHexColor } from './color';
import {
  Appearance,
  BASE_FONT_SIZES,
  BodyWeight,
  COMPONENT_STYLE_SCHEMA,
  ColorRole,
  DEFAULT_THEME_CONFIG,
  DEFAULT_TYPOGRAPHY,
  FontFamilyKey,
  HeadingScale,
  HeadingWeight,
  LineHeightStep,
  PanelBackground,
  RadiusStep,
  SCALING_STEPS,
  StyleKind,
  THEME_SCHEMA_VERSION,
  type BaseFontSize,
  type ColorOverrides,
  type ComponentStyleProp,
  type ComponentStyleValues,
  type ScalingStep,
  type ThemeConfig,
  type TypographyConfig,
} from './schema';

export type ThemeParseResult =
  { ok: true; config: ThemeConfig } | { ok: false; errors: readonly string[] };

const TOP_LEVEL_KEYS: ReadonlySet<string> = new Set([
  'version',
  'name',
  'appearance',
  'accent',
  'neutral',
  'colors',
  'radius',
  'scaling',
  'panelBackground',
  'typography',
  'tokens',
  'components',
]);
const TYPOGRAPHY_KEYS: ReadonlySet<string> = new Set(Object.keys(DEFAULT_TYPOGRAPHY));
const TOKEN_NAME = /^--[a-z][a-z0-9-]*$/;
// A value is data, never markup: no declaration terminators, blocks, escapes or anything that can fetch or script.
const FORBIDDEN_VALUE = /[;{}<>\\]|url\s*\(|@import|expression\s*\(|javascript:/i;
const MAX_VALUE_LENGTH = 200;
const MAX_NAME_LENGTH = 80;
const LENGTH_VALUE = /^(0|-?\d+(\.\d+)?(px|rem|em|%|vw|vh|ch))$/;
const COLOUR_VALUE = /^(transparent|#[0-9a-f]{3}|#[0-9a-f]{6}|#[0-9a-f]{8})$/i;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const enumValues = <T extends string>(enumeration: Record<string, T>): readonly T[] =>
  Object.values(enumeration);

const oneOf = <T extends string>(values: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && (values as readonly string[]).includes(value);

/** Whether a stored value is acceptable for a component style property. */
export const isValidStyleValue = (prop: ComponentStyleProp, value: unknown): value is string => {
  if (typeof value !== 'string' || value.length > MAX_VALUE_LENGTH) return false;
  switch (prop.kind) {
    case StyleKind.Length:
      return LENGTH_VALUE.test(value);
    case StyleKind.Color:
      return COLOUR_VALUE.test(value);
    case StyleKind.Number: {
      const number = Number(value);
      return (
        value.trim() !== '' &&
        Number.isFinite(number) &&
        number >= (prop.min ?? -Infinity) &&
        number <= (prop.max ?? Infinity)
      );
    }
    case StyleKind.Select:
      return (prop.options ?? []).some((option) => option.value === value);
    case StyleKind.Toggle:
      return value === 'true' || value === 'false';
  }
};

const parseColorOverrides = (value: unknown, where: string, errors: string[]): ColorOverrides => {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    errors.push(`${where} must be an object`);
    return {};
  }
  const roles = enumValues(ColorRole);
  const result: ColorOverrides = {};
  for (const [role, colour] of Object.entries(value)) {
    if (!oneOf(roles, role)) errors.push(`${where}.${role} is not a colour role`);
    else if (!isHexColor(colour)) errors.push(`${where}.${role} must be a #rrggbb colour`);
    else result[role] = colour;
  }
  return result;
};

const parseTypography = (value: unknown, errors: string[]): TypographyConfig => {
  if (value === undefined) return DEFAULT_TYPOGRAPHY;
  if (!isRecord(value)) {
    errors.push('typography must be an object');
    return DEFAULT_TYPOGRAPHY;
  }
  for (const key of Object.keys(value))
    if (!TYPOGRAPHY_KEYS.has(key)) errors.push(`typography.${key} is not a typography setting`);
  const pick = <T extends string>(
    key: keyof TypographyConfig,
    values: readonly T[],
    fallback: T,
  ): T => {
    const given = value[key];
    if (given === undefined) return fallback;
    if (oneOf(values, given)) return given;
    errors.push(`typography.${key} must be one of ${values.join(', ')}`);
    return fallback;
  };
  const baseSize = value.baseSize ?? DEFAULT_TYPOGRAPHY.baseSize;
  const validSize = BASE_FONT_SIZES.find((size) => size === baseSize);
  if (validSize === undefined)
    errors.push(`typography.baseSize must be one of ${BASE_FONT_SIZES.join(', ')}`);
  return {
    fontFamily: pick('fontFamily', enumValues(FontFamilyKey), DEFAULT_TYPOGRAPHY.fontFamily),
    baseSize: (validSize ?? DEFAULT_TYPOGRAPHY.baseSize) as BaseFontSize,
    headingScale: pick('headingScale', enumValues(HeadingScale), DEFAULT_TYPOGRAPHY.headingScale),
    bodyWeight: pick('bodyWeight', enumValues(BodyWeight), DEFAULT_TYPOGRAPHY.bodyWeight),
    headingWeight: pick(
      'headingWeight',
      enumValues(HeadingWeight),
      DEFAULT_TYPOGRAPHY.headingWeight,
    ),
    lineHeight: pick('lineHeight', enumValues(LineHeightStep), DEFAULT_TYPOGRAPHY.lineHeight),
  };
};

const parseTokens = (value: unknown, errors: string[]): Record<string, string> => {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    errors.push('tokens must be an object');
    return {};
  }
  const result: Record<string, string> = {};
  for (const [name, tokenValue] of Object.entries(value)) {
    if (!TOKEN_NAME.test(name)) errors.push(`tokens.${name} is not a design token name (--name)`);
    else if (
      typeof tokenValue !== 'string' ||
      tokenValue.length > MAX_VALUE_LENGTH ||
      FORBIDDEN_VALUE.test(tokenValue)
    )
      errors.push(`tokens.${name} has a value that is not allowed`);
    else result[name] = tokenValue;
  }
  return result;
};

const parseComponents = (
  value: unknown,
  errors: string[],
): Record<string, ComponentStyleValues> => {
  if (value === undefined) return {};
  if (!isRecord(value)) {
    errors.push('components must be an object');
    return {};
  }
  const result: Record<string, ComponentStyleValues> = {};
  for (const [component, values] of Object.entries(value)) {
    const schema = COMPONENT_STYLE_SCHEMA[component];
    if (!schema) {
      errors.push(`components.${component} has no style properties`);
      continue;
    }
    if (!isRecord(values)) {
      errors.push(`components.${component} must be an object`);
      continue;
    }
    const accepted: ComponentStyleValues = {};
    for (const [key, given] of Object.entries(values)) {
      const prop = schema.find((candidate) => candidate.key === key);
      if (!prop) errors.push(`components.${component}.${key} is not a supported property`);
      else if (!isValidStyleValue(prop, given))
        errors.push(`components.${component}.${key} has an invalid ${prop.kind} value`);
      else accepted[key] = given;
    }
    if (Object.keys(accepted).length > 0) result[component] = accepted;
  }
  return result;
};

/**
 * Checks an untrusted value (a file, a stored theme, a pasted export) against the theme schema. Missing settings take
 * their defaults, so `{ "version": 1, "accent": "#0f766e" }` is a complete theme; anything unknown or invalid is
 * reported, never silently dropped or applied.
 */
export const parseThemeConfig = (input: unknown): ThemeParseResult => {
  if (!isRecord(input)) return { ok: false, errors: ['a theme must be a JSON object'] };
  const errors: string[] = [];
  for (const key of Object.keys(input))
    if (!TOP_LEVEL_KEYS.has(key)) errors.push(`${key} is not a theme setting`);
  if (input.version !== THEME_SCHEMA_VERSION)
    errors.push(
      `version must be ${THEME_SCHEMA_VERSION} (this build reads schema version ${THEME_SCHEMA_VERSION})`,
    );
  const defaults = DEFAULT_THEME_CONFIG;
  const name = input.name === undefined ? defaults.name : input.name;
  if (typeof name !== 'string' || name.length > MAX_NAME_LENGTH || FORBIDDEN_VALUE.test(name))
    errors.push('name must be a short plain string');
  const colours = (key: 'accent' | 'neutral'): string => {
    const value = input[key] ?? defaults[key];
    if (isHexColor(value)) return value;
    errors.push(`${key} must be a #rrggbb colour`);
    return defaults[key];
  };
  const pick = <T extends string>(key: string, values: readonly T[], fallback: T): T => {
    const given = input[key];
    if (given === undefined) return fallback;
    if (oneOf(values, given)) return given;
    errors.push(`${key} must be one of ${values.join(', ')}`);
    return fallback;
  };
  const scalingGiven = input.scaling ?? defaults.scaling;
  const scaling = SCALING_STEPS.find((step) => step === scalingGiven);
  if (scaling === undefined) errors.push(`scaling must be one of ${SCALING_STEPS.join(', ')}`);
  const colorsInput = input.colors;
  if (colorsInput !== undefined && !isRecord(colorsInput)) errors.push('colors must be an object');
  const colorsRecord = isRecord(colorsInput) ? colorsInput : {};
  for (const key of Object.keys(colorsRecord))
    if (key !== 'light' && key !== 'dark') errors.push(`colors.${key} must be "light" or "dark"`);
  const config: ThemeConfig = {
    version: THEME_SCHEMA_VERSION,
    name: String(name),
    appearance: pick('appearance', enumValues(Appearance), defaults.appearance),
    accent: colours('accent'),
    neutral: colours('neutral'),
    colors: {
      light: parseColorOverrides(colorsRecord.light, 'colors.light', errors),
      dark: parseColorOverrides(colorsRecord.dark, 'colors.dark', errors),
    },
    radius: pick('radius', enumValues(RadiusStep), defaults.radius),
    scaling: (scaling ?? defaults.scaling) as ScalingStep,
    panelBackground: pick('panelBackground', enumValues(PanelBackground), defaults.panelBackground),
    typography: parseTypography(input.typography, errors),
    tokens: parseTokens(input.tokens, errors),
    components: parseComponents(input.components, errors),
  };
  return errors.length > 0 ? { ok: false, errors } : { ok: true, config };
};

/** `parseThemeConfig` for a JSON string; invalid JSON is reported like any other invalid theme. */
export const parseThemeJson = (text: string): ThemeParseResult => {
  try {
    return parseThemeConfig(JSON.parse(text));
  } catch {
    return { ok: false, errors: ['the text is not valid JSON'] };
  }
};

/** A theme as the JSON text to save or share (stable key order, two-space indent). */
export const serializeThemeConfig = (config: ThemeConfig): string =>
  `${JSON.stringify(config, null, 2)}\n`;
