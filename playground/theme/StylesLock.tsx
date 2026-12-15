import type { ReactNode } from 'react';
import type { ImportedCss } from './scopedCss';

/**
 * While a stylesheet is imported it is the one source of the preview's styling, so the preset and custom style
 * controls are switched off (a disabled fieldset disables every control inside it) and a banner says why. Removing
 * the file brings them back with the values they had.
 */
export const StylesLock = ({
  imported,
  onOpenImport,
  children,
}: {
  imported: ImportedCss | null;
  onOpenImport: () => void;
  children: ReactNode;
}) => (
  <>
    {imported ? (
      <div
        className="mt-3 space-y-1.5 rounded-md border border-border bg-muted p-2 text-[11px]"
        role="status"
        data-testid="styles-locked"
      >
        <p>
          <span className="font-medium">{imported.name}</span> is applied, so style options are
          locked. Remove it to edit styles again.
        </p>
        <button
          type="button"
          onClick={onOpenImport}
          data-testid="styles-locked-open"
          className="rounded-md border border-border bg-background px-2 py-1 text-xs hover:bg-accent"
        >
          Open Import CSS
        </button>
      </div>
    ) : null}
    <fieldset
      disabled={imported !== null}
      className="m-0 min-w-0 border-0 p-0 disabled:opacity-50"
      data-testid="styles-fieldset"
    >
      {children}
    </fieldset>
  </>
);
