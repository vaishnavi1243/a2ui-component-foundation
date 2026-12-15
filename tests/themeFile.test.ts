import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('examples/themes/qad-modern-sleek.css', () => {
  const css = readFileSync('examples/themes/qad-modern-sleek.css', 'utf8');
  it('has balanced braces and defines the radius tokens the components read', () => {
    expect(css.split('{').length).toBe(css.split('}').length);
    for (const token of ['--radius-control', '--radius-md', '--primary', '--card', '--border'])
      expect(css).toContain(`${token}:`);
  });
});
