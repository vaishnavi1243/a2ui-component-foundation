import { describe, expect, it } from 'vitest';
import { flourishEmbed, FlourishProblem } from './flourishEmbed';

describe('flourishEmbed', () => {
  it('embeds a published visualization from the one fixed Flourish host', () => {
    expect(flourishEmbed('1234567', 'sankey')).toEqual({
      ok: true,
      src: 'https://flo.uri.sh/visualisation/1234567/embed',
    });
  });

  it('refuses anything that is not a digits-only id: a URL, a path, a script, a blank, a long number', () => {
    for (const bad of [
      'https://public.flourish.studio/visualisation/1/',
      '//evil.example/x',
      '../1',
      '12ab',
      '1 2',
      'javascript:alert(1)',
      '',
      '1'.repeat(13),
    ]) {
      expect(flourishEmbed(bad, 'sankey')).toEqual({ ok: false, problem: FlourishProblem.BadId });
    }
  });

  it('refuses a template outside the closed list', () => {
    expect(flourishEmbed('1', '<script>')).toEqual({
      ok: false,
      problem: FlourishProblem.UnknownTemplate,
    });
  });
});
