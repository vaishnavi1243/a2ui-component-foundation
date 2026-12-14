import {
  ColorRole,
  DEFAULT_THEME_CONFIG,
  RadiusStep,
  Appearance,
  type ThemeConfig,
} from './schema';

/** Accent swatches offered by the playground: a name and the colour. Any `#rrggbb` is allowed in a theme. */
export const ACCENT_SWATCHES: readonly { name: string; value: string }[] = [
  { name: 'Blue', value: '#2563eb' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Violet', value: '#7c3aed' },
  { name: 'Pink', value: '#db2777' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Lime', value: '#65a30d' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Teal', value: '#0d9488' },
  { name: 'Cyan', value: '#0891b2' },
  { name: 'Sky', value: '#0284c7' },
];

/** Neutral (grey) swatches: each is a grey with a slight tint. */
export const NEUTRAL_SWATCHES: readonly { name: string; value: string }[] = [
  { name: 'Slate', value: '#64748b' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Zinc', value: '#71717a' },
  { name: 'Stone', value: '#78716c' },
  { name: 'Sage', value: '#6b7a6a' },
  { name: 'Mauve', value: '#7a6b7a' },
];

const preset = (name: string, changes: Partial<ThemeConfig>): ThemeConfig => ({
  ...DEFAULT_THEME_CONFIG,
  name,
  ...changes,
});

/** Themes that ship with the foundation, selectable by name. They are ordinary configs: copy and edit one. */
export const BUILT_IN_THEMES: readonly ThemeConfig[] = [
  preset('Default', {}),
  preset('Midnight', {
    appearance: Appearance.Dark,
    accent: '#818cf8',
    neutral: '#6b7280',
    radius: RadiusStep.Large,
  }),
  preset('Ocean', { accent: '#0d9488', neutral: '#64748b', radius: RadiusStep.Large }),
  preset('Rose', { accent: '#db2777', neutral: '#7a6b7a', radius: RadiusStep.Full }),
  preset('Paper', {
    accent: '#a6cfa2',
    neutral: '#6b7a6a',
    radius: RadiusStep.None,
    colors: {
      light: { [ColorRole.Border]: '#dce8da' },
      dark: {},
    },
  }),
];

/** The built-in theme with this name, or undefined. */
export const builtInTheme = (name: string): ThemeConfig | undefined =>
  BUILT_IN_THEMES.find((theme) => theme.name.toLowerCase() === name.toLowerCase());
