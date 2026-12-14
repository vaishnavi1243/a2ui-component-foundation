import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REQUIRED_THEME_TOKENS } from '../src/theme/tokens';

const THEMES_DIR = join(__dirname, '..', 'styles', 'themes');
const themeFiles = readdirSync(THEMES_DIR).filter((file) => file.endsWith('.css'));

const definedTokens = (css: string): Set<string> =>
  new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gim)].map((match) => match[1] ?? ''));

describe('design systems (themes)', () => {
  it('ships at least the default, ARKA and one further theme', () => {
    expect(themeFiles).toEqual(expect.arrayContaining(['default.css', 'arka.css', 'midnight.css']));
  });

  it.each(themeFiles)('%s defines every token the components and charts read', (file) => {
    const defined = definedTokens(readFileSync(join(THEMES_DIR, file), 'utf8'));
    const missing = REQUIRED_THEME_TOKENS.filter((token) => !defined.has(token));
    expect(missing).toEqual([]);
  });

  it.each(themeFiles.filter((file) => file !== 'default.css'))(
    '%s is selected only by its own data-theme, so importing several themes never changes the page',
    (file) => {
      const css = readFileSync(join(THEMES_DIR, file), 'utf8');
      expect(css).toContain(`[data-theme='${file.replace('.css', '')}']`);
      expect(css).not.toMatch(/^:root/m);
    },
  );

  it('keeps the default theme on :root as well, so a project with no data-theme still has tokens', () => {
    expect(readFileSync(join(THEMES_DIR, 'default.css'), 'utf8')).toMatch(/^:root,/m);
  });

  it("gives ARKA's theme the chart colours ARKA's charts show today (ECharts 6 default palette)", () => {
    const css = readFileSync(join(THEMES_DIR, 'arka.css'), 'utf8');
    for (const colour of ['#5070dd', '#b6d634', '#505372', '#ff994d', '#0ca8df']) {
      expect(css).toContain(colour);
    }
  });
});
