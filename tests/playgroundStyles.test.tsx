import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ImportCss } from '../playground/theme/ImportCss';
import { StylesLock } from '../playground/theme/StylesLock';
import { assertWellFormed, type ImportedCss } from '../playground/theme/scopedCss';

describe('the Import CSS control', () => {
  const imported: ImportedCss = {
    name: 'brand.css',
    size: 2048,
    css: '',
    warnings: ['careful'],
    rules: 3,
  };

  it('shows the imported file with Replace and Remove, and removes it', async () => {
    const user = userEvent.setup();
    let current: ImportedCss | null = imported;
    render(<ImportCss imported={current} onChange={(next) => (current = next)} />);
    expect(screen.getByTestId('import-css-name')).toHaveTextContent('brand.css (2.0 KB)');
    expect(screen.getByTestId('import-css-warnings')).toHaveTextContent('careful');
    expect(screen.getByTestId('import-css-replace')).toHaveTextContent('Choose a different file');
    expect(screen.getByTestId('import-css-status')).toHaveTextContent('Applied: brand.css');
    expect(screen.getByTestId('import-css-summary')).toHaveTextContent('3 rules');
    await user.click(screen.getByTestId('import-css-remove'));
    expect(current).toBeNull();
  });

  it('shows only the file chooser when nothing is imported', () => {
    render(<ImportCss imported={null} onChange={() => undefined} />);
    expect(screen.getByTestId('import-css-file')).toBeInTheDocument();
    expect(screen.getByTestId('import-css-status')).toHaveTextContent('Nothing applied.');
    expect(screen.getByTestId('import-css-apply')).toBeDisabled();
    expect(screen.queryByTestId('import-css-remove')).toBeNull();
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

  it('shows a loader while a file is checked, then reports an unreadable file by name', async () => {
    let changed = false;
    render(<ImportCss imported={null} onChange={() => (changed = true)} />);
    const input = screen.getByTestId('import-css-file') as HTMLInputElement;
    input.disabled = false;
    fireEvent.change(input, {
      target: { files: [new File(['a { color: red;'], 'broken.css', { type: 'text/css' })] },
    });
    expect(await screen.findByTestId('import-css-loading')).toHaveTextContent('broken.css');
    await waitFor(() => expect(screen.queryByTestId('import-css-loading')).toBeNull());
    expect(screen.getByTestId('import-css-error')).toHaveTextContent('broken.css was not imported');
    expect(changed).toBe(false);
  });
});

describe('the styles lock', () => {
  const imported: ImportedCss = { name: 'brand.css', size: 10, css: '', warnings: [], rules: 1 };
  const Panel = ({ file }: { file: ImportedCss | null }) => (
    <StylesLock imported={file} onOpenImport={() => undefined}>
      <input aria-label="Accent" />
      <button type="button">Reset</button>
    </StylesLock>
  );

  it('leaves the style controls alone when nothing is imported', () => {
    render(<Panel file={null} />);
    expect(screen.queryByTestId('styles-locked')).toBeNull();
    expect(screen.getByLabelText('Accent')).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled();
  });

  it('switches every control off and says why while a file is imported', () => {
    render(<Panel file={imported} />);
    expect(screen.getByTestId('styles-locked')).toHaveTextContent('brand.css is applied');
    expect(screen.getByLabelText('Accent')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });

  it('offers a way to the Import CSS tab', async () => {
    const user = userEvent.setup();
    let opened = false;
    render(
      <StylesLock imported={imported} onOpenImport={() => (opened = true)}>
        <span />
      </StylesLock>,
    );
    await user.click(screen.getByTestId('styles-locked-open'));
    expect(opened).toBe(true);
  });
});

describe('structure check', () => {
  it('accepts well-formed CSS, including braces inside strings and comments', () => {
    expect(() =>
      assertWellFormed('a { content: "}"; } /* { */ b { color: red; }', 2),
    ).not.toThrow();
    expect(() =>
      assertWellFormed('a { content: "/*"; }\nb { color: red; } /* ok */', 2),
    ).not.toThrow();
  });

  it('names the line of an unclosed block or a stray brace', () => {
    expect(() => assertWellFormed('a { color: red; }\nb {\n color: blue;\n', 1)).toThrow('line 2');
    expect(() => assertWellFormed('a { color: red; }\n}\n', 1)).toThrow('line 2');
  });

  it('rejects an empty file, a file with no rules and a file with unreadable rules', () => {
    expect(() => assertWellFormed('  ', 0)).toThrow('empty');
    expect(() => assertWellFormed('/* nothing */', 0)).toThrow('No CSS rules');
    expect(() => assertWellFormed('a { color: red; } !!! { color: blue; }', 1)).toThrow('1 of 2');
  });
});
