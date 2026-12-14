import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readChartTheme } from '../src/theme/chartTheme';

const THEMES_DIR = join(__dirname, '..', 'styles', 'themes');
const css = (name: string) => readFileSync(join(THEMES_DIR, `${name}.css`), 'utf8');

const addStyle = (text: string) => {
  const style = document.createElement('style');
  style.textContent = text;
  document.head.append(style);
};

const chartIn = (theme: string | null) => {
  const holder = document.createElement('div');
  if (theme !== null) holder.setAttribute('data-theme', theme);
  const chart = document.createElement('div');
  holder.append(chart);
  document.body.append(holder);
  return { holder, chart };
};

describe('theme switching and project overrides, against the real theme files', () => {
  beforeEach(() => {
    for (const name of ['default', 'arka', 'midnight']) addStyle(css(name));
  });
  afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
  });

  it('gives the same chart a different palette under each design system', () => {
    const arka = readChartTheme(chartIn('arka').chart).palette[0];
    const midnight = readChartTheme(chartIn('midnight').chart).palette[0];
    const fallbackToDefault = readChartTheme(chartIn(null).chart).palette[0];
    expect(arka).toBe('#5070dd');
    expect(midnight).toBe('#a78bfa');
    expect(fallbackToDefault).toBe('#2563eb');
    expect(new Set([arka, midnight, fallbackToDefault]).size).toBe(3);
  });

  it('restyles a chart when the theme attribute changes, with no rebuild', () => {
    const { holder, chart } = chartIn('arka');
    expect(readChartTheme(chart).palette[0]).toBe('#5070dd');
    holder.setAttribute('data-theme', 'midnight');
    expect(readChartTheme(chart).palette[0]).toBe('#a78bfa');
  });

  it("lets a project override one token in its own CSS without editing the foundation's files", () => {
    addStyle("[data-theme='arka'] { --chart-1: #ff00aa; }");
    const theme = readChartTheme(chartIn('arka').chart);
    expect(theme.palette[0]).toBe('#ff00aa');
    expect(theme.palette[1]).toBe('#b6d634');
  });
});
