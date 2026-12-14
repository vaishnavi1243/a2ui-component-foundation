import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderThemeFiles } from '../scripts/themeFiles';

const ROOT = join(__dirname, '..');

// `pnpm theme:files` sets UPDATE_THEME_FILES and rewrites the files; a normal run only checks them.
describe('generated theme files', () => {
  for (const [path, content] of Object.entries(renderThemeFiles())) {
    it(`${path} matches the theme schema`, () => {
      const file = join(ROOT, path);
      if (process.env.UPDATE_THEME_FILES) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, content);
      }
      // A missing or stale file is reported by path: run `pnpm theme:files` to rewrite them.
      expect({ path, exists: existsSync(file) }).toEqual({ path, exists: true });
      expect({ path, same: readFileSync(file, 'utf8') === content }).toEqual({ path, same: true });
    });
  }
});
