import { useState } from 'react';
import {
  COMPONENT_STYLE_SCHEMA,
  isValidStyleValue,
  StyleKind,
  cssValueOf,
  styleKeyFor,
  type ComponentStyleProp,
} from '../../src';
import { Field, Segmented, SelectInput, SmallButton, TextInput } from './controls';
import { CustomStyles } from './CustomStyles';
import type { CustomRule } from './scopedCss';
import type { ThemeEditor } from './useThemeConfig';

export enum OverrideScope {
  Preview = 'preview',
  All = 'all',
}

const SCOPES = [
  { value: OverrideScope.Preview, label: 'This preview' },
  { value: OverrideScope.All, label: 'Every instance' },
];

const Control = ({
  prop,
  value,
  onChange,
  testId,
}: {
  prop: ComponentStyleProp;
  value: string | undefined;
  onChange: (value: string | null) => void;
  testId: string;
}) => {
  switch (prop.kind) {
    case StyleKind.Color:
      return (
        <Field label={prop.label} hint={value ?? 'theme default'}>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={prop.label}
              value={value && /^#[0-9a-f]{6}$/i.test(value) ? value : '#808080'}
              onChange={(event) => onChange(event.target.value)}
              data-testid={testId}
              className="size-6 cursor-pointer rounded border border-border bg-transparent p-0"
            />
            {value ? (
              <SmallButton onClick={() => onChange(null)} testId={`${testId}-reset`}>
                Reset
              </SmallButton>
            ) : null}
          </div>
        </Field>
      );
    case StyleKind.Select:
      return (
        <SelectInput
          label={prop.label}
          value={value ?? ''}
          options={[{ value: '', label: 'Theme default' }, ...(prop.options ?? [])]}
          onChange={(next) => onChange(next === '' ? null : next)}
          testId={testId}
        />
      );
    case StyleKind.Toggle:
      return (
        <SelectInput
          label={prop.label}
          value={value ?? ''}
          options={[
            { value: '', label: 'Default' },
            { value: 'true', label: 'Shown' },
            { value: 'false', label: 'Hidden' },
          ]}
          onChange={(next) => onChange(next === '' ? null : next)}
          testId={testId}
        />
      );
    case StyleKind.Number:
      return (
        <Field
          label={prop.label}
          hint={value === undefined ? 'default' : `${value}${prop.unit ?? ''}`}
        >
          <div className="flex items-center gap-2">
            <input
              type="range"
              aria-label={prop.label}
              min={prop.min}
              max={prop.max}
              step={prop.step}
              value={value ?? prop.min ?? 0}
              onChange={(event) => onChange(event.target.value)}
              data-testid={testId}
              className="min-w-0 flex-1 accent-primary"
            />
            {value !== undefined ? (
              <SmallButton onClick={() => onChange(null)} testId={`${testId}-reset`}>
                Reset
              </SmallButton>
            ) : null}
          </div>
        </Field>
      );
    default:
      return <LengthInput prop={prop} value={value} onChange={onChange} testId={testId} />;
  }
};

/** A length (`1.5rem`, `24px`, `50%`): typed freely, kept in the theme only while it is a valid length. */
const LengthInput = ({
  prop,
  value,
  onChange,
  testId,
}: {
  prop: ComponentStyleProp;
  value: string | undefined;
  onChange: (value: string | null) => void;
  testId: string;
}) => {
  const [draft, setDraft] = useState(value ?? '');
  const invalid = draft.trim() !== '' && !isValidStyleValue(prop, draft.trim());
  return (
    <div>
      <TextInput
        label={prop.label}
        value={draft}
        placeholder={prop.hint ?? 'theme default'}
        hint="e.g. 1.5rem"
        onChange={(next) => {
          setDraft(next);
          const trimmed = next.trim();
          if (trimmed === '') onChange(null);
          else if (isValidStyleValue(prop, trimmed)) onChange(trimmed);
        }}
        testId={testId}
      />
      {invalid ? (
        <p className="mt-0.5 text-[11px] text-danger" role="alert" data-testid={`${testId}-error`}>
          Use a number with a unit: px, rem, em, %, vw, vh or ch.
        </p>
      ) : null}
    </div>
  );
};

/**
 * The properties a component genuinely supports, as controls. Only these are listed: anything else a component
 * looks like follows the global theme. A value that is not valid for its property (a length without a unit) is
 * kept out of the theme, and the field says so.
 */
export const ComponentPanel = ({
  editor,
  component,
  scope,
  onScopeChange,
  customRules,
  onCustomRulesChange,
}: {
  editor: ThemeEditor;
  component: string | null;
  scope: OverrideScope;
  onScopeChange: (scope: OverrideScope) => void;
  customRules: readonly CustomRule[];
  onCustomRulesChange: (rules: CustomRule[]) => void;
}) => {
  const key = component ? styleKeyFor(component) : null;
  if (component === null) {
    return (
      <p className="py-3 text-xs text-muted-foreground" data-testid="component-panel-none">
        Open a component page to style it. The theme gallery uses the whole theme as an application
        would.
      </p>
    );
  }
  if (key === null) {
    return (
      <div className="space-y-3 py-3">
        <p className="text-xs text-muted-foreground" data-testid="component-panel-unsupported">
          {component} has no preset styling. It follows the global theme: colour, radius, scaling
          and type. Add custom styles below to go further.
        </p>
        <CustomStyles rules={customRules} onChange={onCustomRulesChange} />
      </div>
    );
  }
  const props = COMPONENT_STYLE_SCHEMA[key] ?? [];
  const values = editor.config.components[key] ?? {};
  const overridden = Object.keys(values).length;
  return (
    <div className="space-y-3 py-3" data-testid="component-panel" data-component-key={key}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold">{key}</h3>
        <SmallButton
          onClick={() => editor.clearComponent(key)}
          disabled={overridden === 0}
          testId="component-reset"
        >
          Reset {overridden > 0 ? `(${overridden})` : ''}
        </SmallButton>
      </div>
      <Segmented
        label="Applies to"
        value={scope}
        options={SCOPES}
        onChange={onScopeChange}
        testId="component-scope"
      />
      <p className="text-[11px] text-muted-foreground">
        {scope === OverrideScope.Preview
          ? 'Only the preview on this page changes. The values are still saved in the exported theme.'
          : 'Every instance of this component under the theme changes, as an application using the exported theme would see.'}
      </p>
      {props.map((prop) => (
        <Control
          key={prop.key}
          prop={prop}
          value={values[prop.key]}
          onChange={(value) => editor.setComponentValue(key, prop.key, value)}
          testId={`component-${prop.key}`}
        />
      ))}
      <p className="text-[11px] text-muted-foreground" data-testid="component-css-preview">
        {Object.entries(values)
          .map(([name, value]) => {
            const prop = props.find((candidate) => candidate.key === name);
            return prop ? `${name}: ${cssValueOf(prop, value)}` : name;
          })
          .join(' · ')}
      </p>
      <CustomStyles rules={customRules} onChange={onCustomRulesChange} />
    </div>
  );
};
