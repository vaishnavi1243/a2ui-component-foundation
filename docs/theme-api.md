# Theme consumption API

How an application themes the foundation: apply a built-in theme or one exported from the playground, switch light,
dark and system at runtime, and override tokens or single components, all without touching the foundation's source and
without the playground.

A theme is one JSON object (the **theme configuration**). `ThemeProvider` turns it into CSS variables; components read
the variables. The playground is only an editor for that object.

## Install and import

```bash
pnpm add a2ui-component-foundation
```

```tsx
import 'a2ui-component-foundation/styles.css'; // the components' styles (Tailwind-compiled)
import { ThemeProvider, parseThemeConfig, BUILT_IN_THEMES } from 'a2ui-component-foundation';
```

A host that already runs Tailwind v4 imports `a2ui-component-foundation/tailwind.css` instead of `styles.css` (see
[getting started](getting-started.md)). Nothing else is needed: the variables the components read are set by
`ThemeProvider`, and every one has a fallback, so components also render, in the default look, without a provider.

## Apply a theme

```tsx
import acme from './acme.theme.json'; // exported from the playground

const parsed = parseThemeConfig(acme); // validates; a problem names the setting
if (!parsed.ok) throw new Error(parsed.errors.join('; '));

<ThemeProvider config={parsed.config}>
  <App />
</ThemeProvider>;
```

| Prop | Meaning |
| --- | --- |
| `config` | Controlled: the theme to apply. |
| `defaultConfig`, `storageKey` | Uncontrolled: the starting theme, optionally kept in `localStorage` (validated on load). |
| `onConfigChange` | Called with every change made through `useTheme()`. |
| `scope` | `element` (default): wraps children in an element carrying the variables, so several themes can share a page. `document`: sets them on `<html>`. |
| `className` | Class of the wrapper element (`element` scope). |

Built-in themes: `BUILT_IN_THEMES` (Default, Midnight, Ocean, Rose, Paper); `builtInTheme('ocean')`. They are ordinary
configs. Copy one and change it.

## Switch at runtime

```tsx
const { config, updateConfig } = useTheme();
updateConfig({ appearance: 'dark' }); // 'light' | 'dark' | 'system' (follows the operating system, live)
updateConfig({ accent: '#0d9488', neutral: '#6b7280' });
updateConfig({ radius: 'large', scaling: 105 });
```

Charts redraw by themselves. Without React state, `themeToCss(config, '.app')` gives the theme as a stylesheet
(`system` emits a `prefers-color-scheme: dark` block), and `resolveTheme(config)` gives the variables for any tool.

## The configuration

`schema/theme.schema.json` (export `a2ui-component-foundation/theme.schema.json`) is the JSON Schema; the TypeScript
type is `ThemeConfig`. Only `version` is required; every other setting has a default, so
`{ "version": 1, "accent": "#0f766e" }` is a complete theme. Unknown or invalid settings are errors, never ignored.

| Setting | Values |
| --- | --- |
| `appearance` | `light`, `dark`, `system` |
| `accent`, `neutral` | `#rrggbb`. The accent is the brand colour; the neutral's hue tints backgrounds, borders and text. |
| `colors.light`, `colors.dark` | Per-appearance overrides by role: `background`, `surface`, `text`, `textSecondary`, `border`, `success`, `warning`, `error`, `info`. A role not given is derived. |
| `radius` | `none`, `small`, `medium`, `large`, `full` |
| `scaling` | `90`, `95`, `100`, `105`, `110` (percent; spacing and type scale together) |
| `panelBackground` | `solid`, `translucent` |
| `typography` | `fontFamily` (`sans`, `serif`, `mono`), `baseSize` (13-16), `headingScale`, `bodyWeight`, `headingWeight`, `lineHeight` |
| `tokens` | Raw design-token overrides, `{ "--primary": "#123456" }`, applied last: the escape hatch, also for the project's own variables |
| `components` | Per-component overrides, see below |

Colours are derived together. A new accent re-derives the button, focus ring, hover tint, the first chart colour and
every foreground; status colours are solid fills with a foreground checked for contrast; the chart palette follows the
accent. `resolveTheme(config).contrast` lists the WCAG checks (text 4.5:1, graphics 3:1).

Radius `full` makes buttons and inputs pills; cards, tables and dialogs stay rounded, never pills. Scaling multiplies the
spacing unit and every type step; sizes written in pixels inside charts do not scale.

## Component overrides

`components` holds style values by component key. Only supported properties exist; each is listed in
`COMPONENT_STYLE_SCHEMA` (the playground builds its controls from it). Values are checked: lengths need a unit
(`24px`, `1.5rem`, `50%`), colours are hex.

| Key | Properties |
| --- | --- |
| `KpiCard` | `maxWidth`, `padding`, `radius`, `background`, `borderColor`, `titleSize`, `labelSize`, `valueSize`, `deltaSize`, `deltaColor` |
| `DataTable` | `fontSize`, `background`, `headerBackground`, `headerColor`, `density`, `cellPaddingX`, `dividerColor` |
| `Button` | `height`, `paddingX`, `radius`, `fontSize`, `fontWeight` (the default size; small and extra-small keep their compact look) |
| `TextField` | `paddingY`, `paddingX`, `radius`, `fontSize`, `borderColor`, `background` |
| `Card` | `padding`, `radius`, `background`, `borderColor`, `shadow` |
| `Chart` and one key per chart type (`BarChart`, `LineChart`, `DonutChart` ...) | `height`, `maxWidth`, `background`, `gridVisible`, `legendPosition`, `labelSize`, `tooltipBackground`, `tooltipText`, `tooltipBorder`, `color1` to `color6`; `BarChart` and `StackedBarChart` add `barWidth`; `LineChart` adds `lineWidth`, `symbolSize` |

A chart reads its own key first, then `Chart`, then the global tokens, so `Chart: { gridVisible: "false" }` applies to
every chart and `BarChart: { gridVisible: "true" }` makes one type an exception. A `LegendPosition` other than `top`
reserves space only for charts whose legend the chart draws itself (line and stacked bar).

Under the hood an override is one CSS variable, `--a2ui-<component>-<property>` (`--a2ui-kpi-card-padding`), read by the
component with a fallback to its normal look. A project can set those variables in its own CSS too.

## Extend without changing the foundation

```tsx
const theme = {
  ...parsed.config,
  tokens: { ...parsed.config.tokens, '--project-banner': '#fef3c7' },
  components: { ...parsed.config.components, Card: { padding: '1.25rem' } },
};
```

Layers, from lowest: component defaults, the generated theme, `tokens`, `components`. A theme file is data, so a team
keeps it in version control and re-exports from the playground when the design changes.

## Verify

`examples/consumer` is a separate project that imports only the installed package and applies
`examples/themes/acme.theme.json`, a file exported from the playground. `pnpm verify:consumer` packs the package,
installs it there, type-checks and builds it, and fails if the consumer imports the playground or the sources.
`tests/consumerTheme.test.tsx` applies the same file to real components.
