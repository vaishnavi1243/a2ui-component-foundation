import {
  checkContrast,
  generateColorTokens,
  type ContrastCheck,
  type ResolvedAppearance,
} from './palette';
import { generateMetricTokens, generateRootStyle } from './metrics';
import {
  Appearance,
  COMPONENT_STYLE_SCHEMA,
  StyleKind,
  componentStyleVar,
  type ComponentStyleProp,
  type ThemeConfig,
} from './schema';

export interface ResolvedTheme {
  /** The appearance in force: `system` is resolved with the preference given. */
  appearance: ResolvedAppearance;
  /** Every CSS variable to set on the themed element, in application order. */
  variables: Record<string, string>;
  /** Plain properties for the themed element (surface colour, text, font). */
  rootStyle: Record<string, string>;
  /** AA contrast checks of the generated colours. */
  contrast: ContrastCheck[];
}

const PANEL_BLUR: Record<string, string> = { solid: '0px', translucent: '14px' };

/** What a component style value becomes as a CSS variable value. */
export const cssValueOf = (prop: ComponentStyleProp, value: string): string => {
  switch (prop.kind) {
    case StyleKind.Toggle:
      return value === 'true' ? '1' : '0';
    case StyleKind.Number:
      return `${value}${prop.unit ?? ''}`;
    case StyleKind.Select:
      return prop.options?.find((option) => option.value === value)?.css ?? value;
    default:
      return value;
  }
};

/** The variables of the component-specific overrides in a config. */
export const componentVariables = (config: ThemeConfig): Record<string, string> => {
  const variables: Record<string, string> = {};
  for (const [component, values] of Object.entries(config.components)) {
    for (const prop of COMPONENT_STYLE_SCHEMA[component] ?? []) {
      const value = values[prop.key];
      if (value !== undefined)
        variables[componentStyleVar(component, prop.key)] = cssValueOf(prop, value);
    }
  }
  return variables;
};

/** The appearance a config shows, given whether the system prefers dark. */
export const resolveAppearance = (
  config: ThemeConfig,
  systemPrefersDark: boolean,
): ResolvedAppearance => {
  if (config.appearance === Appearance.System) return systemPrefersDark ? 'dark' : 'light';
  return config.appearance === Appearance.Dark ? 'dark' : 'light';
};

/**
 * Turns a theme configuration into the CSS variables that style the whole foundation: derived colours for the
 * appearance, radius, scaling and type tokens, panel treatment, then the config's raw token overrides and its
 * component-specific variables. Pure and deterministic: the same config always gives the same variables.
 */
export const resolveTheme = (config: ThemeConfig, systemPrefersDark = false): ResolvedTheme => {
  const appearance = resolveAppearance(config, systemPrefersDark);
  const colours = generateColorTokens(config, appearance, config.colors[appearance]);
  const variables: Record<string, string> = {
    ...colours,
    ...generateMetricTokens(config),
    '--panel-blur': PANEL_BLUR[config.panelBackground] ?? '0px',
    ...config.tokens,
    ...componentVariables(config),
  };
  return {
    appearance,
    variables,
    rootStyle: generateRootStyle(config.typography),
    contrast: checkContrast(colours),
  };
};

const declarations = (variables: Record<string, string>, indent: string): string =>
  Object.entries(variables)
    .map(([name, value]) => `${indent}${name}: ${value};`)
    .join('\n');

/**
 * A theme as plain CSS for a selector, for applications that want a stylesheet and no runtime. `system` appearance
 * emits the light tokens and a `prefers-color-scheme: dark` block, so the browser switches by itself.
 */
export const themeToCss = (config: ThemeConfig, selector = ':root'): string => {
  const rootStyle = Object.entries(generateRootStyle(config.typography))
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  const block = (appearance: ResolvedAppearance, indent: string, withRoot: boolean): string => {
    const { variables } = resolveTheme({
      ...config,
      appearance: appearance === 'dark' ? Appearance.Dark : Appearance.Light,
    });
    const scheme = `${indent}color-scheme: ${appearance};`;
    return `${indent.slice(0, -2)}${selector} {\n${scheme}\n${declarations(variables, indent)}${withRoot ? `\n${rootStyle.replace(/^ {2}/gm, indent)}` : ''}\n${indent.slice(0, -2)}}`;
  };
  if (config.appearance !== Appearance.System)
    return `${block(config.appearance === Appearance.Dark ? 'dark' : 'light', '  ', true)}\n`;
  return `${block('light', '  ', true)}\n@media (prefers-color-scheme: dark) {\n${block('dark', '    ', false)}\n}\n`;
};
