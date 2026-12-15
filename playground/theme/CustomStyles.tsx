import { useId } from 'react';
import { checkRules, scopeSupported, type CustomRule } from './scopedCss';
import { SmallButton } from './controls';

/** Suggestions only: any property name the browser knows, or a `--custom-property`, can be typed. */
const SUGGESTED_PROPERTIES = [
  'color',
  'background',
  'background-color',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing',
  'text-transform',
  'text-align',
  'text-decoration',
  'width',
  'height',
  'min-width',
  'max-width',
  'padding',
  'margin',
  'gap',
  'border',
  'border-radius',
  'border-color',
  'box-shadow',
  'opacity',
  'outline',
  'filter',
  'transform',
  'display',
  'overflow',
];

const FIELD =
  'min-w-0 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring';

let counter = 0;
const newId = () => `rule-${Date.now().toString(36)}-${(counter += 1)}`;

/**
 * Free-form styling for the preview, beside the preset controls and on top of them. Each row is a selector inside
 * the preview (empty means the preview root), a CSS property and a value; any property is accepted and applies as it
 * is typed. A row the browser does not accept is marked and applies nothing.
 */
export const CustomStyles = ({
  rules,
  onChange,
}: {
  rules: readonly CustomRule[];
  onChange: (rules: CustomRule[]) => void;
}) => {
  const listId = useId();
  const checks = new Map(checkRules(rules).map((check) => [check.id, check]));
  const update = (id: string, patch: Partial<CustomRule>) =>
    onChange(rules.map((rule) => (rule.id === id ? { ...rule, ...patch } : rule)));
  return (
    <div className="space-y-2 border-t border-border pt-3" data-testid="custom-styles">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold">Custom styles</h3>
        <div className="flex gap-1.5">
          <SmallButton
            onClick={() =>
              onChange([...rules, { id: newId(), selector: '', property: '', value: '' }])
            }
            testId="custom-add"
          >
            Add property
          </SmallButton>
          <SmallButton
            onClick={() => onChange([])}
            disabled={rules.length === 0}
            testId="custom-clear"
          >
            Clear
          </SmallButton>
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        Any CSS property and value, applied to the preview as you type. Leave the selector empty for
        the preview root, or target a part, such as <code>button</code> or{' '}
        <code>[data-testid]</code>.
      </p>
      {!scopeSupported() ? (
        <p className="text-[11px] text-danger" role="alert" data-testid="custom-unsupported">
          This browser cannot confine styles to the preview (CSS @scope), so custom styles are off.
        </p>
      ) : null}
      <datalist id={listId}>
        {SUGGESTED_PROPERTIES.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <ul className="space-y-2">
        {rules.map((rule, index) => {
          const check = checks.get(rule.id);
          const filled = rule.property.trim() !== '' || rule.value.trim() !== '';
          return (
            <li key={rule.id} className="space-y-1" data-testid={`custom-row-${index}`}>
              <div className="flex gap-1">
                <input
                  aria-label="Selector"
                  className={`w-20 ${FIELD}`}
                  value={rule.selector}
                  placeholder="root"
                  onChange={(event) => update(rule.id, { selector: event.target.value })}
                  data-testid={`custom-selector-${index}`}
                />
                <input
                  aria-label="Property"
                  list={listId}
                  className={`w-24 ${FIELD}`}
                  value={rule.property}
                  placeholder="property"
                  onChange={(event) => update(rule.id, { property: event.target.value })}
                  data-testid={`custom-property-${index}`}
                />
                <input
                  aria-label="Value"
                  className={`flex-1 ${FIELD}`}
                  value={rule.value}
                  placeholder="value"
                  onChange={(event) => update(rule.id, { value: event.target.value })}
                  data-testid={`custom-value-${index}`}
                />
                <button
                  type="button"
                  aria-label="Remove property"
                  onClick={() => onChange(rules.filter((item) => item.id !== rule.id))}
                  data-testid={`custom-remove-${index}`}
                  className="rounded-md border border-border bg-background px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  x
                </button>
              </div>
              {filled && check && !check.selectorOk ? (
                <p
                  className="text-[11px] text-danger"
                  role="alert"
                  data-testid={`custom-error-${index}`}
                >
                  That selector is not valid, so this row applies nothing.
                </p>
              ) : filled && check && !check.declarationOk ? (
                <p
                  className="text-[11px] text-danger"
                  role="alert"
                  data-testid={`custom-error-${index}`}
                >
                  The browser does not accept this property and value, so this row applies nothing.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
