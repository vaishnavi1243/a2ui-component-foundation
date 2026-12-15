import { useRef, useState } from 'react';
import { SmallButton } from './controls';
import { MAX_IMPORT_BYTES, scopeImportedCss, scopeSupported, type ImportedCss } from './scopedCss';

const kilobytes = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

type Busy = { message: string } | null;

const Spinner = () => (
  <span
    aria-hidden="true"
    className="size-3 shrink-0 animate-spin rounded-full border-2 border-border border-t-foreground"
  />
);

const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
  <section className="space-y-1.5" aria-label={title}>
    <h3 className="flex items-center gap-2 text-xs font-medium">
      <span className="flex size-4 items-center justify-center rounded-full bg-muted text-[10px]">
        {n}
      </span>
      {title}
    </h3>
    <div className="pl-6">{children}</div>
  </section>
);

/**
 * Imports one complete `.css` file as the preview's stylesheet in three steps: choose the file, it is checked, then
 * apply it. The file is confined to the preview root (see `scopeImportedCss`), applies to standard and custom
 * components alike, and can be replaced or removed.
 */
export const ImportCss = ({
  imported,
  onChange,
}: {
  imported: ImportedCss | null;
  onChange: (next: ImportedCss | null) => void;
}) => {
  const input = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState<ImportedCss | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const supported = scopeSupported();

  const check = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setReady(null);
    if (!/\.css$/i.test(file.name)) return setError('Choose a file that ends in .css.');
    if (file.size > MAX_IMPORT_BYTES)
      return setError(
        `That file is ${kilobytes(file.size)}; the limit is ${kilobytes(MAX_IMPORT_BYTES)}.`,
      );
    setBusy({ message: `Checking ${file.name}...` });
    try {
      const [text] = await Promise.all([file.text(), pause(500)]);
      const { css, warnings, rules } = scopeImportedCss(text);
      setReady({ name: file.name, size: file.size, css, warnings, rules });
    } catch (reason) {
      setError(
        `${file.name} was not imported. ${reason instanceof Error ? reason.message : String(reason)}`,
      );
    } finally {
      setBusy(null);
    }
  };

  const apply = async () => {
    if (!ready) return;
    setBusy({ message: 'Updating styles. Applying the file to the preview...' });
    await pause(600);
    onChange(ready);
    setReady(null);
    setBusy(null);
  };

  const shown = ready ?? imported;
  let statusText = 'Nothing applied.';
  if (ready) statusText = 'Ready to apply.';
  else if (imported)
    statusText = `Applied: ${imported.name}. Style options in the other tabs are locked.`;
  return (
    <div className="space-y-4" data-testid="import-css">
      <header className="space-y-1">
        <h2 className="text-sm font-medium">Import a stylesheet</h2>
        <p className="text-[11px] text-muted-foreground">
          Restyle the preview with your own .css file. It affects the preview only, never this panel
          or the page around it.
        </p>
      </header>

      {!supported ? (
        <p className="text-[11px] text-danger" role="alert" data-testid="import-css-unsupported">
          This browser cannot confine styles to the preview (CSS @scope), so importing is off.
        </p>
      ) : null}

      <Step n={1} title="Choose a CSS file">
        <input
          ref={input}
          type="file"
          accept=".css,text/css"
          aria-label="Choose a CSS file"
          disabled={!supported || busy !== null}
          onChange={(event) => {
            void check(event.target.files?.[0]);
            event.target.value = '';
          }}
          data-testid="import-css-file"
          className={shown ? 'sr-only' : 'w-full text-[11px]'}
        />
        {shown ? (
          <div className="space-y-1">
            <p className="truncate text-xs" data-testid="import-css-name">
              {shown.name} <span className="text-muted-foreground">({kilobytes(shown.size)})</span>
            </p>
            <SmallButton
              onClick={() => input.current?.click()}
              testId="import-css-replace"
              disabled={busy !== null}
            >
              Choose a different file
            </SmallButton>
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground">Up to {kilobytes(MAX_IMPORT_BYTES)}.</p>
        )}
      </Step>

      <Step n={2} title="Review">
        {busy ? (
          <p
            className="flex items-center gap-2 text-[11px] text-muted-foreground"
            role="status"
            data-testid="import-css-loading"
          >
            <Spinner />
            {busy.message}
          </p>
        ) : error ? (
          <p className="text-[11px] text-danger" role="alert" data-testid="import-css-error">
            {error}
          </p>
        ) : ready ? (
          <p className="text-[11px]" data-testid="import-css-ready">
            The file is valid CSS with {ready.rules} {ready.rules === 1 ? 'rule' : 'rules'}. It is
            not applied yet.
          </p>
        ) : imported ? (
          <p className="text-[11px]" data-testid="import-css-summary">
            {imported.rules} {imported.rules === 1 ? 'rule' : 'rules'} in the file.
          </p>
        ) : (
          <p className="text-[11px] text-muted-foreground">
            The file is checked as soon as you choose it.
          </p>
        )}
        {(ready ?? imported)?.warnings.length ? (
          <ul
            className="mt-1 list-disc space-y-0.5 pl-4 text-[11px] text-muted-foreground"
            data-testid="import-css-warnings"
          >
            {(ready ?? imported)?.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        ) : null}
      </Step>

      <Step n={3} title="Apply to the preview">
        <div className="space-y-1.5">
          <p className="text-[11px]" data-testid="import-css-status">
            {statusText}
          </p>
          <div className="flex gap-1.5">
            <SmallButton
              onClick={() => void apply()}
              testId="import-css-apply"
              disabled={!ready || busy !== null}
            >
              Apply to preview
            </SmallButton>
            {imported ? (
              <SmallButton
                onClick={() => {
                  setError(null);
                  setReady(null);
                  onChange(null);
                }}
                testId="import-css-remove"
                disabled={busy !== null}
              >
                Remove
              </SmallButton>
            ) : null}
          </div>
        </div>
      </Step>

      <details className="text-[11px] text-muted-foreground" data-testid="import-css-help">
        <summary className="cursor-pointer text-xs text-foreground">
          What the file can contain
        </summary>
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          <li>
            <code>:root</code>, <code>html</code> and <code>body</code> mean the preview.
          </li>
          <li>Colour, radius, font and shadow variables such as --primary and --radius-control.</li>
          <li>Ordinary rules for any element, standard or custom component.</li>
          <li>@keyframes and @font-face are kept but renamed so they cannot clash.</li>
          <li>@import is ignored. A .dark block only applies inside an element with that class.</li>
        </ul>
      </details>
    </div>
  );
};
