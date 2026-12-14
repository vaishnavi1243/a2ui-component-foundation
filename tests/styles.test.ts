import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
let compiled = '';

describe('compiled stylesheet (dist/styles.css)', () => {
  beforeAll(() => {
    const out = join(mkdtempSync(join(tmpdir(), 'a2ui-foundation-')), 'styles.css');
    execFileSync(
      join(ROOT, 'node_modules', '.bin', 'tailwindcss'),
      ['-i', 'styles/base.css', '-o', out],
      {
        cwd: ROOT,
        stdio: 'pipe',
      },
    );
    compiled = readFileSync(out, 'utf8');
  }, 60_000);

  it('contains the classes the components use, so a consumer never has to scan the sources', () => {
    for (const selector of ['.bg-primary', '.border-danger', '.bg-card', '.text-card-foreground']) {
      expect(compiled).toContain(selector);
    }
    expect(compiled).toContain('border-l-primary');
  });

  it('maps utilities onto the semantic tokens, never onto a colour value', () => {
    expect(compiled).toMatch(/--color-primary:\s*var\(--primary\)/);
    expect(compiled).toMatch(/--radius-md:/);
    expect(compiled).not.toMatch(/--color-primary:\s*#/);
  });

  it('ships no reset, so it does not restyle the consuming application', () => {
    expect(compiled).not.toContain('box-sizing: border-box');
  });
});
