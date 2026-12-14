import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { REQUIRED_THEME_TOKENS } from '../tokens';
import {
  ACCENT_SWATCHES,
  Appearance,
  BUILT_IN_THEMES,
  COMPONENT_STYLE_SCHEMA,
  DEFAULT_THEME_CONFIG,
  NEUTRAL_SWATCHES,
  PanelBackground,
  RadiusStep,
  ThemeProvider,
  componentStyleVar,
  contrastRatio,
  parseThemeConfig,
  parseThemeJson,
  resolveTheme,
  serializeThemeConfig,
  themeToCss,
  useTheme,
  type ThemeConfig,
} from './index';

const withChanges = (changes: Partial<ThemeConfig>): ThemeConfig => ({
  ...DEFAULT_THEME_CONFIG,
  ...changes,
});

describe('resolveTheme', () => {
  it('defines every token a design system must, for every accent, neutral and appearance', () => {
    for (const accent of ACCENT_SWATCHES) {
      for (const neutral of NEUTRAL_SWATCHES) {
        for (const appearance of [Appearance.Light, Appearance.Dark]) {
          const { variables } = resolveTheme(
            withChanges({ accent: accent.value, neutral: neutral.value, appearance }),
          );
          const missing = REQUIRED_THEME_TOKENS.filter((token) => !(token in variables));
          expect(
            missing.map((token) => `${accent.name}/${neutral.name}/${appearance} ${token}`),
          ).toEqual([]);
        }
      }
    }
  });

  it('keeps text readable (WCAG AA) for every accent in light and dark', () => {
    for (const accent of ACCENT_SWATCHES) {
      for (const appearance of [Appearance.Light, Appearance.Dark]) {
        const { contrast } = resolveTheme(withChanges({ accent: accent.value, appearance }));
        const failing = contrast
          .filter((check) => !check.passes)
          .map((check) => `${check.label} ${check.ratio.toFixed(2)}`);
        expect(failing.map((check) => `${accent.name} ${appearance} ${check}`)).toEqual([]);
      }
    }
  });

  it('derives related colours together: a new accent moves the button, ring, tint and first chart colour', () => {
    const blue = resolveTheme(withChanges({ accent: '#2563eb' })).variables;
    const green = resolveTheme(withChanges({ accent: '#16a34a' })).variables;
    const unchanged = ['--primary', '--ring', '--accent', '--chart-1'].filter(
      (token) => green[token] === blue[token],
    );
    expect(unchanged).toEqual([]);
    expect(green['--primary-foreground']).toMatch(/^#/);
  });

  it('re-derives foreground, muted and border when the background is overridden, and keeps text readable', () => {
    const { variables } = resolveTheme(
      withChanges({ colors: { light: { background: '#fdf6e3' }, dark: {} } }),
    );
    expect(variables['--background']).toBe('#fdf6e3');
    expect(contrastRatio(variables['--foreground'] ?? '', '#fdf6e3')).toBeGreaterThanOrEqual(4.5);
    expect(variables['--muted']).not.toBe(resolveTheme(DEFAULT_THEME_CONFIG).variables['--muted']);
    const dark = resolveTheme(
      withChanges({
        appearance: Appearance.Dark,
        colors: { light: { background: '#fdf6e3' }, dark: {} },
      }),
    );
    expect(dark.variables['--background']).not.toBe('#fdf6e3');
  });

  it('makes dark mode dark and light mode light', () => {
    const light = resolveTheme(DEFAULT_THEME_CONFIG);
    const dark = resolveTheme(withChanges({ appearance: Appearance.Dark }));
    expect(contrastRatio(light.variables['--background'] ?? '', '#ffffff')).toBeLessThan(1.1);
    expect(contrastRatio(dark.variables['--background'] ?? '', '#000000')).toBeLessThan(2);
    expect(dark.appearance).toBe('dark');
  });

  it('follows the system preference for the system appearance', () => {
    const config = withChanges({ appearance: Appearance.System });
    expect(resolveTheme(config, true).appearance).toBe('dark');
    expect(resolveTheme(config, false).appearance).toBe('light');
  });

  it('maps radius steps: containers and controls, with Full turning controls into pills only', () => {
    const none = resolveTheme(withChanges({ radius: RadiusStep.None })).variables;
    const full = resolveTheme(withChanges({ radius: RadiusStep.Full })).variables;
    expect(none['--radius']).toBe('0px');
    expect(none['--radius-control']).toBe('0px');
    expect(full['--radius-control']).toBe('9999px');
    expect(full['--radius']).toBe('1.25rem');
  });

  it('scales spacing and every type step together, without zoom or transforms', () => {
    const base = resolveTheme(DEFAULT_THEME_CONFIG).variables;
    const big = resolveTheme(withChanges({ scaling: 110 })).variables;
    expect(base['--spacing']).toBe('0.25rem');
    expect(big['--spacing']).toBe('0.275rem');
    expect(Number.parseFloat(big['--text-sm'] ?? '0')).toBeCloseTo(0.875 * 1.1, 3);
    expect(base['--a2ui-scale']).toBe('1');
  });

  it('applies the base font size, heading scale and line height to the right type steps', () => {
    const large = resolveTheme(
      withChanges({
        typography: {
          ...DEFAULT_THEME_CONFIG.typography,
          baseSize: 16,
          headingScale: 'large' as never,
          lineHeight: 'relaxed' as never,
        },
      }),
    ).variables;
    const base = resolveTheme(DEFAULT_THEME_CONFIG).variables;
    expect(Number.parseFloat(large['--text-sm'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(base['--text-sm'] ?? '0'),
    );
    const headingGrowth =
      Number.parseFloat(large['--text-xl'] ?? '0') / Number.parseFloat(base['--text-xl'] ?? '1');
    const bodyGrowth =
      Number.parseFloat(large['--text-sm'] ?? '0') / Number.parseFloat(base['--text-sm'] ?? '1');
    expect(headingGrowth).toBeGreaterThan(bodyGrowth);
    expect(Number.parseFloat(large['--text-sm--line-height'] ?? '0')).toBeGreaterThan(
      Number.parseFloat(base['--text-sm--line-height'] ?? '0'),
    );
  });

  it('makes panels translucent with a blur only when asked', () => {
    const solid = resolveTheme(DEFAULT_THEME_CONFIG).variables;
    const glass = resolveTheme(
      withChanges({ panelBackground: PanelBackground.Translucent }),
    ).variables;
    expect(solid['--panel-blur']).toBe('0px');
    expect(glass['--panel-blur']).not.toBe('0px');
    expect(glass['--card']).toContain('/');
    expect(glass['--chart-tooltip-bg']).toMatch(/^#/);
  });

  it('writes component overrides as namespaced variables, converting toggles, selects and numbers', () => {
    const { variables } = resolveTheme(
      withChanges({
        components: {
          KpiCard: { padding: '2rem' },
          DataTable: { density: 'compact' },
          BarChart: { gridVisible: 'false', barWidth: '40', color1: '#ff0000' },
        },
      }),
    );
    expect(variables[componentStyleVar('KpiCard', 'padding')]).toBe('2rem');
    expect(variables['--a2ui-data-table-density']).toBe('0.125rem');
    expect(variables['--a2ui-bar-chart-grid-visible']).toBe('0');
    expect(variables['--a2ui-bar-chart-bar-width']).toBe('40%');
    expect(variables['--a2ui-bar-chart-color1']).toBe('#ff0000');
    expect(variables['--a2ui-line-chart-grid-visible']).toBeUndefined();
  });

  it('lets raw token overrides extend the theme and win over derived values', () => {
    const { variables } = resolveTheme(
      withChanges({ tokens: { '--primary': '#123456', '--my-brand': '#abcdef' } }),
    );
    expect(variables['--primary']).toBe('#123456');
    expect(variables['--my-brand']).toBe('#abcdef');
  });
});

describe('theme configuration schema', () => {
  it('fills defaults for a minimal config', () => {
    const result = parseThemeConfig({ version: 1, accent: '#0f766e' });
    expect(result.ok && result.config.accent).toBe('#0f766e');
    expect(result.ok && result.config.radius).toBe(RadiusStep.Medium);
  });

  it('round-trips every built-in theme through JSON', () => {
    for (const theme of BUILT_IN_THEMES) {
      const parsed = parseThemeJson(serializeThemeConfig(theme));
      expect({ name: theme.name, config: parsed.ok && parsed.config }).toEqual({
        name: theme.name,
        config: theme,
      });
    }
  });

  it('reports every problem, not only the first', () => {
    const result = parseThemeConfig({
      version: 2,
      accent: 'blue',
      radius: 'huge',
      scaling: 120,
      extra: 1,
    });
    expect(result.ok).toBe(false);
    const text = JSON.stringify(!result.ok && result.errors);
    for (const part of ['version', 'accent', 'radius', 'scaling', 'extra'])
      expect(text).toContain(part);
  });

  it('refuses values that could inject CSS or fetch resources', () => {
    for (const value of [
      'red; background: url(x)',
      '} body { display:none',
      'url(https://evil.test/x)',
      '@import "x"',
    ]) {
      const result = parseThemeConfig({ version: 1, tokens: { '--brand': value } });
      expect({ value, ok: result.ok }).toEqual({ value, ok: false });
    }
    expect(parseThemeConfig({ version: 1, tokens: { color: 'red' } }).ok).toBe(false);
    expect(parseThemeConfig({ version: 1, name: '<script>' }).ok).toBe(false);
  });

  it('accepts only supported component properties with valid values', () => {
    expect(
      parseThemeConfig({
        version: 1,
        components: { KpiCard: { padding: '24px', background: '#fff' } },
      }).ok,
    ).toBe(true);
    for (const components of [
      { KpiCard: { padding: 'huge' } },
      { KpiCard: { nonsense: '1px' } },
      { Unknown: { padding: '1px' } },
      { BarChart: { barWidth: '500' } },
      { DataTable: { density: 'dense' } },
    ])
      expect({ components, ok: parseThemeConfig({ version: 1, components }).ok }).toEqual({
        components,
        ok: false,
      });
  });

  it('rejects text that is not JSON', () => {
    expect(parseThemeJson('{nope').ok).toBe(false);
  });

  it('has a schema entry for every property key it can emit, with unique keys per component', () => {
    for (const [component, props] of Object.entries(COMPONENT_STYLE_SCHEMA)) {
      const keys = props.map((prop) => prop.key);
      expect({ component, unique: new Set(keys).size }).toEqual({ component, unique: keys.length });
    }
  });
});

describe('themeToCss', () => {
  it('writes a stylesheet for a selector, with a dark media block for the system appearance', () => {
    const fixed = themeToCss(withChanges({ appearance: Appearance.Dark }), '.app');
    expect(fixed).toContain('.app {');
    expect(fixed).toContain('color-scheme: dark');
    expect(fixed).not.toContain('prefers-color-scheme');
    const system = themeToCss(withChanges({ appearance: Appearance.System }));
    expect(system).toContain('@media (prefers-color-scheme: dark)');
    expect(system).toContain(':root {');
  });
});

describe('ThemeProvider', () => {
  const Probe = () => {
    const { config, updateConfig } = useTheme();
    return (
      <button type="button" onClick={() => updateConfig({ radius: RadiusStep.None })}>
        {config.radius}
      </button>
    );
  };

  it('applies the variables and surface styles to its element and removes them when they go away', () => {
    const { rerender } = render(
      <ThemeProvider config={withChanges({ components: { Button: { height: '3rem' } } })}>
        <span>child</span>
      </ThemeProvider>,
    );
    const root = screen.getByText('child').parentElement as HTMLElement;
    expect(root.style.getPropertyValue('--primary')).toMatch(/^#/);
    expect(root.style.getPropertyValue('--a2ui-button-height')).toBe('3rem');
    expect(root.style.getPropertyValue('background-color')).toBe('var(--background)');
    expect(root.dataset.appearance).toBe('light');
    rerender(
      <ThemeProvider config={withChanges({ appearance: Appearance.Dark })}>
        <span>child</span>
      </ThemeProvider>,
    );
    expect(root.style.getPropertyValue('--a2ui-button-height')).toBe('');
    expect(root.dataset.appearance).toBe('dark');
    expect(root.style.getPropertyValue('color-scheme')).toBe('dark');
  });

  it('applies to the document element in document scope', () => {
    const { unmount } = render(
      <ThemeProvider config={DEFAULT_THEME_CONFIG} scope="document">
        <span>child</span>
      </ThemeProvider>,
    );
    expect(document.documentElement.style.getPropertyValue('--primary')).toMatch(/^#/);
    unmount();
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
  });

  it('holds and changes its own theme when uncontrolled, and persists it when given a key', () => {
    localStorage.clear();
    render(
      <ThemeProvider defaultConfig={DEFAULT_THEME_CONFIG} storageKey="test-theme">
        <Probe />
      </ThemeProvider>,
    );
    act(() => screen.getByRole('button').click());
    expect(screen.getByRole('button').textContent).toBe('none');
    expect(JSON.parse(localStorage.getItem('test-theme') ?? '{}').radius).toBe('none');
  });

  it('follows the system colour scheme live', () => {
    let listener: ((event: { matches: boolean }) => void) | undefined;
    const matchMedia = vi.fn(() => ({
      matches: false,
      addEventListener: (_: string, handler: (event: { matches: boolean }) => void) => {
        listener = handler;
      },
      removeEventListener: () => undefined,
    }));
    vi.stubGlobal('matchMedia', matchMedia);
    render(
      <ThemeProvider config={withChanges({ appearance: Appearance.System })}>
        <span>child</span>
      </ThemeProvider>,
    );
    const root = screen.getByText('child').parentElement as HTMLElement;
    expect(root.dataset.appearance).toBe('light');
    act(() => listener?.({ matches: true }));
    expect(root.dataset.appearance).toBe('dark');
    vi.unstubAllGlobals();
  });

  it('throws a clear error when useTheme is used without a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Probe />)).toThrow(/ThemeProvider/);
    spy.mockRestore();
  });
});
