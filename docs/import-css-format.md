# Import CSS: file format

A guide for designers. It covers what the playground accepts in an imported stylesheet and what it ignores.
Start from `examples/themes/template.css` (a documented starter) or `examples/themes/qad-modern-sleek.css`
(a finished example).

## How to test

1. Run the playground (`pnpm playground`, then open http://localhost:5199/).
2. Open **Theme panel**, then the **Import CSS** tab.
3. **Choose a CSS file**, read the **Review** line, then click **Apply to preview**.
4. Use the component list on the left to check the other components. **Remove** brings back the normal theme.

While a file is applied, the Global theme and Component tabs are locked. Remove the file to use them again.

## The file

- A plain `.css` file, up to 512 KB. No Sass, no Tailwind directives, no `@import`.
- Valid CSS only. An empty file, a file with no rules, an unclosed `{` or a stray `}` is rejected with the line number.
- Put the design tokens in `:root { ... }`. In this playground `:root`, `html` and `body` mean the preview.
- Light mode only. A `.dark { ... }` block is accepted but has no effect.
- Everything applies to the preview only. It cannot change the playground panel or the page around it.

## Tokens that change the components

Spelling matters: a name that is not in this list is ignored.

| Group    | Variables                                                                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Surfaces | `--background` `--foreground` `--card` `--card-foreground` `--popover` `--popover-foreground` `--muted` `--muted-foreground`                                                    |
| Actions  | `--primary` `--primary-foreground` `--secondary` `--secondary-foreground` `--accent` `--accent-foreground`                                                                      |
| Feedback | `--success` `--warning` `--danger` `--info`, each with a `-foreground` pair. Use `--danger`; `--destructive` is not read.                                                       |
| Lines    | `--border` `--input` `--ring`                                                                                                                                                   |
| Charts   | `--chart-1` to `--chart-5`: the series colours, in order                                                                                                                        |
| Shape    | `--radius` (cards), `--radius-sm` `--radius-md` `--radius-lg`, `--radius-control` (buttons and inputs)                                                                          |
| Type     | `--font-sans` `--font-mono` `--font-weight-medium`. A font only shows if it is installed on the machine; the file cannot load one from the internet.                           |

## Per-component variables

Optional. Each one changes a single component.

| Component  | Variables (prefix `--a2ui-`)                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Button     | `button-radius` `button-height` `button-padding-x` `button-font-size` `button-font-weight`                                     |
| Card       | `card-radius` `card-padding` `card-border-color` `card-background` `card-shadow`                                               |
| Input      | `input-radius` `input-border-color` `input-background` `input-padding-x` `input-padding-y` `input-font-size`                   |
| KPI card   | `kpi-card-radius` `kpi-card-padding` `kpi-card-background` `kpi-card-border-color` `kpi-card-value-size` `kpi-card-delta-color` |
| Data table | `data-table-header-background` `data-table-header-color` `data-table-divider-color` `data-table-cell-padding-x` `data-table-density` |
| Bar chart  | `bar-chart-color1` `bar-chart-bar-width` `bar-chart-label-size` `bar-chart-legend-position` `bar-chart-grid-visible`           |

## Ordinary rules

Normal selectors also work and reach every component, including custom ones: `button { letter-spacing: 0.02em; }`.
A rule here wins over a variable for the same property.

## What is handled for you

- `@keyframes` and `@font-face` are kept but renamed (prefix `pgimp-`) so they cannot clash with the page.
- `@import` is ignored, and the Review step says so.

## Common reasons a change does not show

- The variable name is misspelt, or it is one the components do not read (for example `--destructive`).
- The value is not valid CSS (`--primary: blue-ish;`).
- A component draws that part itself. Chart series colours come from `--chart-1` to `--chart-5`, not from `color` rules.
