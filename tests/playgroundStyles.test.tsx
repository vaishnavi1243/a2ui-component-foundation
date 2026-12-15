import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { CustomStyles } from '../playground/theme/CustomStyles';
import { ImportCss } from '../playground/theme/ImportCss';
import {
  checkRules,
  customRulesToCss,
  declarationOf,
  selectorOf,
  type CustomRule,
  type ImportedCss,
} from '../playground/theme/scopedCss';

const rule = (selector: string, property: string, value: string): CustomRule => ({
  id: `${selector}|${property}`,
  selector,
  property,
  value,
});

describe('custom style rows', () => {
  it('accept any ordinary property, not only the presets', () => {
    for (const [property, value] of [
      ['color', 'rebeccapurple'],
      ['font-size', '1.25rem'],
      ['margin', '4px 8px'],
      ['border', '2px dashed red'],
      ['box-shadow', '0 1px 3px rgba(0,0,0,.4)'],
      ['letter-spacing', '0.1em'],
    ] as const)
      expect(declarationOf(property, value), property).not.toBeNull();
  });

  it('refuse a name or value the browser does not take', () => {
    expect(declarationOf('not-a-property', '1')).toBeNull();
    expect(declarationOf('color', 'not a colour')).toBeNull();
    expect(declarationOf('', 'red')).toBeNull();
    expect(declarationOf('color', '')).toBeNull();
  });

  it('cannot close their own block to write a rule outside the scope', () => {
    expect(declarationOf('color', 'red; } body { display: none; } x {')).toBeNull();
    expect(declarationOf('color', 'red } body { display:none')).toBeNull();
    const css = customRulesToCss([rule('', 'color', 'red; } body { display: none; } x {')]);
    expect(css).toBe('');
  });

  it('read an empty selector as the preview root and refuse an invalid one', () => {
    expect(selectorOf('')).toBe(':scope');
    expect(selectorOf('  button ')).toBe('button');
    expect(selectorOf('[data-testid]')).toBe('[data-testid]');
    expect(selectorOf('((')).toBeNull();
    expect(selectorOf('a { } b')).toBeNull();
    expect(selectorOf('@media x')).toBeNull();
  });

  it('are written inside @scope, one block each, and only when accepted', () => {
    const css = customRulesToCss([
      rule('button', 'border-radius', '20px'),
      rule('', 'color', 'teal'),
      rule('button', 'bogus', 'x'),
    ]);
    expect(css.startsWith('@scope ([data-pg-scope])')).toBe(true);
    expect(css).toContain('button { border-radius: 20px; }');
    expect(css).toContain(':scope { color: teal; }');
    expect(css).not.toContain('bogus');
    expect(customRulesToCss([])).toBe('');
  });

  it('report which rows the browser rejects', () => {
    const [good, badProperty, badSelector] = checkRules([
      rule('', 'color', 'red'),
      rule('', 'nope', 'red'),
      rule('((', 'color', 'red'),
    ]);
    expect(good).toMatchObject({ selectorOk: true, declarationOk: true });
    expect(badProperty).toMatchObject({ selectorOk: true, declarationOk: false });
    expect(badSelector).toMatchObject({ selectorOk: false, declarationOk: true });
  });
});

describe('the custom styles editor', () => {
  const Harness = ({ initial = [] as CustomRule[] }) => {
    const [rules, setRules] = useState<CustomRule[]>(initial);
    return (
      <>
        <CustomStyles rules={rules} onChange={setRules} />
        <output data-testid="count">{rules.length}</output>
      </>
    );
  };

  it('adds, edits and removes rows', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByTestId('custom-add'));
    await user.click(screen.getByTestId('custom-add'));
    expect(screen.getByTestId('count')).toHaveTextContent('2');
    await user.type(screen.getByTestId('custom-property-0'), 'color');
    await user.type(screen.getByTestId('custom-value-0'), 'red');
    expect(screen.getByTestId('custom-property-0')).toHaveValue('color');
    expect(screen.getByTestId('custom-value-0')).toHaveValue('red');
    await user.click(screen.getByTestId('custom-remove-0'));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    await user.click(screen.getByTestId('custom-clear'));
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('marks a row the browser does not accept', async () => {
    const user = userEvent.setup();
    render(<Harness initial={[rule('', 'nope', 'x')]} />);
    expect(await screen.findByTestId('custom-error-0')).toHaveTextContent(/does not accept/);
    await user.clear(screen.getByTestId('custom-property-0'));
    await user.type(screen.getByTestId('custom-property-0'), 'color');
    await user.clear(screen.getByTestId('custom-value-0'));
    await user.type(screen.getByTestId('custom-value-0'), 'red');
    expect(screen.queryByTestId('custom-error-0')).toBeNull();
  });
});

describe('the Import CSS control', () => {
  const imported: ImportedCss = { name: 'brand.css', size: 2048, css: '', warnings: ['careful'] };

  it('shows the imported file with Replace and Remove, and removes it', async () => {
    const user = userEvent.setup();
    let current: ImportedCss | null = imported;
    render(<ImportCss imported={current} onChange={(next) => (current = next)} />);
    expect(screen.getByTestId('import-css-name')).toHaveTextContent('brand.css (2.0 KB)');
    expect(screen.getByTestId('import-css-warnings')).toHaveTextContent('careful');
    expect(screen.getByTestId('import-css-replace')).toBeInTheDocument();
    await user.click(screen.getByTestId('import-css-remove'));
    expect(current).toBeNull();
  });

  it('shows only the file chooser when nothing is imported', () => {
    render(<ImportCss imported={null} onChange={() => undefined} />);
    expect(screen.queryByTestId('import-css-current')).toBeNull();
    expect(screen.getByTestId('import-css-file')).toBeInTheDocument();
  });

  it('refuses a file that is not .css, and says so', async () => {
    let changed = false;
    render(<ImportCss imported={null} onChange={() => (changed = true)} />);
    const input = screen.getByTestId('import-css-file');
    // jsdom cannot confine styles, so the chooser is disabled there; enable it to reach the file check.
    (input as HTMLInputElement).disabled = false;
    fireEvent.change(input, {
      target: { files: [new File(['x'], 'notes.txt', { type: 'text/plain' })] },
    });
    expect(await screen.findByTestId('import-css-error')).toHaveTextContent('.css');
    expect(changed).toBe(false);
  });
});
