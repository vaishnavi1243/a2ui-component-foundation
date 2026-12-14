import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  Button,
  Card,
  ThemeProvider,
  parseThemeConfig,
  resolveTheme,
  themeToCss,
  type ThemeConfig,
} from '../src';
import { KpiCardPart } from '../src/renderer/components/surfaceParts';
import { ComponentType } from '../src/renderer/types';

// The theme the consumer example applies: exported from the playground, read as a plain file, nothing recreated.
const exported: unknown = JSON.parse(
  readFileSync(join(__dirname, '../examples/themes/acme.theme.json'), 'utf8'),
);

const load = (): ThemeConfig => {
  const parsed = parseThemeConfig(exported);
  if (!parsed.ok) throw new Error(parsed.errors.join('; '));
  return parsed.config;
};

describe('applying a theme exported from the playground', () => {
  it('is a valid theme', () => {
    expect(parseThemeConfig(exported).ok).toBe(true);
  });

  it('styles real components through ThemeProvider, with no styling recreated by the consumer', () => {
    const config = load();
    render(
      <ThemeProvider config={config}>
        <Button testId="themed-button">Go</Button>
        <KpiCardPart
          part={{
            id: 'kpi',
            type: ComponentType.KpiCard,
            title: 'Revenue',
            subtitle: '',
            status: 'CALCULATED',
            highlights: [{ label: 'Total', value: '1' }],
          }}
          testId="themed-kpi"
        />
        <Card testId="themed-card">x</Card>
      </ThemeProvider>,
    );
    const root = screen.getByTestId('themed-button').closest('[data-a2ui-theme]') as HTMLElement;
    const { variables } = resolveTheme(config);
    // Every variable the engine resolves is on the themed element: colour, radius, scale and the component overrides.
    for (const [name, value] of Object.entries(variables))
      expect(root.style.getPropertyValue(name)).toBe(value);
    expect(root.style.getPropertyValue('--primary')).toMatch(/^#/);
    expect(root.style.getPropertyValue('--radius')).toBe('0.75rem');
    expect(root.style.getPropertyValue('--spacing')).toBe('0.2625rem');
    expect(root.style.getPropertyValue('--a2ui-button-height')).toBe('2.5rem');
    expect(root.style.getPropertyValue('--a2ui-kpi-card-padding')).toBe('1.5rem');
    // The components read those variables by name, so the values reach them.
    expect(screen.getByTestId('themed-button').className).toContain('--a2ui-button-height');
    expect(screen.getByTestId('themed-kpi').className).toContain('--a2ui-kpi-card-padding');
  });

  it('exports the same theme as a stylesheet for an application that wants no runtime', () => {
    const css = themeToCss(load(), '.acme');
    expect(css).toContain('.acme {');
    expect(css).toContain('--a2ui-button-height: 2.5rem;');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
  });
});
