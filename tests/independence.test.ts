import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..', 'src');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });

const files = sourceFiles(SRC);

describe('the foundation stays independent and themeable', () => {
  it('finds the source files it is meant to guard', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it('imports nothing from ARKA', () => {
    const offenders = files.filter((file) =>
      /from '@arka\/|reference_apps|\/contracts\//.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });

  it('makes no network call to a product API', () => {
    const offenders = files.filter((file) =>
      /\bfetch\(|XMLHttpRequest|axios/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => file.replace(SRC, ''))).toEqual([]);
  });

  it('names no colour value outside the theme fallback, token and theme-engine files', () => {
    // The theme engine (src/theme/config) is where colours are generated and defaults are declared: that is its job.
    const allowed = ['chartTheme.ts', '/theme/config/'];
    const offenders = files.filter(
      (file) =>
        !allowed.some((name) => file.includes(name)) &&
        /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders.map((file) => file.replace(SRC, ''))).toEqual([]);
  });
});
