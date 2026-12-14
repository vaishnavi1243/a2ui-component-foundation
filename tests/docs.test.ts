import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderComponentDocs } from '../scripts/componentDocs.ts';

describe('docs/components.md', () => {
  it('is what the generator produces now (run `pnpm docs:components` after changing a sample or the catalogue)', () => {
    expect(readFileSync(join(__dirname, '..', 'docs', 'components.md'), 'utf8')).toBe(
      renderComponentDocs(),
    );
  });
});
