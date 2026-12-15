import { useRef, useState } from 'react';
import { SmallButton } from './controls';
import { MAX_IMPORT_BYTES, scopeImportedCss, scopeSupported, type ImportedCss } from './scopedCss';

const kilobytes = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

/**
 * Imports one complete `.css` file as the preview's stylesheet. The file is confined to the preview root (see
 * `scopeImportedCss`), applies to standard and custom components alike, and can be replaced or removed.
 */
export const ImportCss = ({
  imported,
  onChange,
}: {
  imported: ImportedCss | null;
  onChange: (next: ImportedCss | null) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const supported = scopeSupported();

  const load = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!/\.css$/i.test(file.name)) return setError('Choose a file that ends in .css.');
    if (file.size > MAX_IMPORT_BYTES)
      return setError(
        `That file is ${kilobytes(file.size)}; the limit is ${kilobytes(MAX_IMPORT_BYTES)}.`,
      );
    try {
      const { css, warnings } = scopeImportedCss(await file.text());
      onChange({ name: file.name, size: file.size, css, warnings });
    } catch (reason) {
      setError(
        `The file could not be read as CSS: ${reason instanceof Error ? reason.message : String(reason)}`,
      );
    }
  };

  return (
    <div className="space-y-2" data-testid="import-css">
      <p className="text-[11px] text-muted-foreground">
        A complete .css file, applied to the preview only. Its rules cannot reach this panel or the
        page around the preview. <code>:root</code>, <code>html</code> and <code>body</code> in the
        file mean the preview.
      </p>
      {!supported ? (
        <p className="text-[11px] text-danger" role="alert" data-testid="import-css-unsupported">
          This browser cannot confine styles to the preview (CSS @scope), so importing is off.
        </p>
      ) : null}
      <input
        ref={input}
        type="file"
        accept=".css,text/css"
        aria-label="Choose a CSS file"
        disabled={!supported}
        onChange={(event) => {
          void load(event.target.files?.[0]);
          event.target.value = '';
        }}
        data-testid="import-css-file"
        className={imported ? 'sr-only' : 'w-full text-[11px]'}
      />
      {imported ? (
        <div className="space-y-1.5" data-testid="import-css-current">
          <p className="truncate text-xs" data-testid="import-css-name">
            {imported.name}{' '}
            <span className="text-muted-foreground">({kilobytes(imported.size)})</span>
          </p>
          <div className="flex gap-1.5">
            <SmallButton onClick={() => input.current?.click()} testId="import-css-replace">
              Replace
            </SmallButton>
            <SmallButton
              onClick={() => {
                setError(null);
                onChange(null);
              }}
              testId="import-css-remove"
            >
              Remove
            </SmallButton>
          </div>
          {imported.warnings.length > 0 ? (
            <ul
              className="list-disc space-y-0.5 pl-4 text-[11px] text-muted-foreground"
              data-testid="import-css-warnings"
            >
              {imported.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p className="text-[11px] text-danger" role="alert" data-testid="import-css-error">
          {error}
        </p>
      ) : null}
    </div>
  );
};
