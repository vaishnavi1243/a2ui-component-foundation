# Theming guide

Two ways to theme the foundation. **Theme configuration** (a JSON object applied by `ThemeProvider`, edited in the playground's theme panel) is the way for an application: see [theme-api.md](theme-api.md). **Design-system CSS files** (below) are the underlying tokens; use them when an application has no JavaScript theming, or to define a new base look.

A design system is one CSS file that sets the semantic tokens. Components name tokens, never colours, spacing or fonts.

## Use a theme

```css
/* once, in your app's entry stylesheet */
@import 'a2ui-component-foundation/styles.css';
@import 'a2ui-component-foundation/themes/default.css';
@import 'a2ui-component-foundation/themes/arka.css';
```

```html
<html data-theme="arka"> <!-- or any ancestor: a subtree can use a different design system -->
```

`default` also applies to `:root`, so a project with no `data-theme` still has every token. Every other theme applies
only inside its own `[data-theme='<name>']`, so importing several themes never changes the page by itself.

## Override tokens in your project

Declare the same variable in your own CSS after the theme; nothing in the foundation changes:

```css
[data-theme='arka'] {
  --chart-1: #0a7;
  --radius: 0.25rem;
}
```

## Add a design system

Copy `styles/themes/default.css`, rename the selector to `[data-theme='yourname']` (no `:root`), and set every token.
`tests/themes.test.ts` fails for any theme that omits a token the components or charts read.

## Charts

Charts read `--chart-1` to `--chart-9`, `--chart-grid`, `--chart-axis`, `--chart-label`, the tooltip tokens and the
`--chart-positive`, `--chart-negative`, `--chart-total` meaning colours from the element they draw in, through
`readChartTheme` and `useChartTheme`, and refresh when `data-theme`, `class` or `style` changes on the chart or any
ancestor. `toEChartsTheme` turns the result into an ECharts theme object.

## Token groups

Surface: `--background --foreground --card --card-foreground --popover --popover-foreground --muted --muted-foreground
--border --input --ring`. Brand: `--primary --secondary --accent` (each with `-foreground`). Status: `--success --warning
--danger --info` (each with `-foreground`). Style: `--radius --shadow-sm-value --shadow-md-value --font-family-sans
--font-family-mono --duration-base`. Chart: as above, plus the optional `--chart-font` (chart text; the page font when
not set). The authoritative list is `src/theme/tokens/tokens.ts`.
