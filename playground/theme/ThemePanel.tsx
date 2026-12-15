import { useState } from 'react';
import {
  ACCENT_SWATCHES,
  Appearance,
  BASE_FONT_SIZES,
  BUILT_IN_THEMES,
  BodyWeight,
  ColorRole,
  FontFamilyKey,
  HeadingScale,
  HeadingWeight,
  LineHeightStep,
  NEUTRAL_SWATCHES,
  PanelBackground,
  RadiusStep,
  SCALING_STEPS,
  type ResolvedTheme,
} from '../../src';
import {
  ColorField,
  Section,
  Segmented,
  SelectInput,
  SmallButton,
  Swatches,
  TextInput,
} from './controls';
import { ImportCss } from './ImportCss';
import type { ImportedCss } from './scopedCss';
import type { ThemeEditor } from './useThemeConfig';

const ROLE_ROWS: readonly { role: ColorRole; label: string; token: string }[] = [
  { role: ColorRole.Background, label: 'Background', token: '--background' },
  { role: ColorRole.Surface, label: 'Surface (cards, panels)', token: '--card' },
  { role: ColorRole.Text, label: 'Primary text', token: '--foreground' },
  { role: ColorRole.TextSecondary, label: 'Secondary text', token: '--muted-foreground' },
  { role: ColorRole.Border, label: 'Border', token: '--border' },
  { role: ColorRole.Success, label: 'Success', token: '--success' },
  { role: ColorRole.Warning, label: 'Warning', token: '--warning' },
  { role: ColorRole.Error, label: 'Error', token: '--danger' },
  { role: ColorRole.Info, label: 'Info', token: '--info' },
];

const APPEARANCES = [
  { value: Appearance.Light, label: 'Light' },
  { value: Appearance.Dark, label: 'Dark' },
  { value: Appearance.System, label: 'System' },
];
const RADII = [
  { value: RadiusStep.None, label: 'None' },
  { value: RadiusStep.Small, label: 'Small' },
  { value: RadiusStep.Medium, label: 'Medium' },
  { value: RadiusStep.Large, label: 'Large' },
  { value: RadiusStep.Full, label: 'Full' },
];
const SCALES = SCALING_STEPS.map((step) => ({ value: step, label: `${step}%` }));
const PANELS = [
  { value: PanelBackground.Solid, label: 'Solid' },
  { value: PanelBackground.Translucent, label: 'Translucent' },
];
const FAMILIES = [
  { value: FontFamilyKey.Sans, label: 'Sans-serif' },
  { value: FontFamilyKey.Serif, label: 'Serif' },
  { value: FontFamilyKey.Mono, label: 'Monospace' },
];
const BASE_SIZES = BASE_FONT_SIZES.map((size) => ({ value: size, label: `${size}px` }));
const HEADINGS = [
  { value: HeadingScale.Compact, label: 'Compact' },
  { value: HeadingScale.Default, label: 'Default' },
  { value: HeadingScale.Large, label: 'Large' },
];
const BODY_WEIGHTS = [
  { value: BodyWeight.Regular, label: 'Regular' },
  { value: BodyWeight.Medium, label: 'Medium' },
];
const HEADING_WEIGHTS = [
  { value: HeadingWeight.Medium, label: 'Medium' },
  { value: HeadingWeight.Semibold, label: 'Semibold' },
  { value: HeadingWeight.Bold, label: 'Bold' },
];
const LINE_HEIGHTS = [
  { value: LineHeightStep.Tight, label: 'Tight' },
  { value: LineHeightStep.Normal, label: 'Normal' },
  { value: LineHeightStep.Relaxed, label: 'Relaxed' },
];

const download = (name: string, text: string) => {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme'}.theme.json`;
  link.click();
  URL.revokeObjectURL(url);
};

/** The global theme controls: everything here changes the whole foundation, never one component. */
export const ThemePanel = ({
  editor,
  resolved,
  importedCss,
  onImportedCssChange,
}: {
  editor: ThemeEditor;
  resolved: ResolvedTheme;
  importedCss: ImportedCss | null;
  onImportedCssChange: (next: ImportedCss | null) => void;
}) => {
  const { config } = editor;
  const [importText, setImportText] = useState('');
  const [importErrors, setImportErrors] = useState<readonly string[] | null>(null);
  const [saveName, setSaveName] = useState('');
  const [copied, setCopied] = useState(false);
  const appearance = resolved.appearance;
  const overrides = config.colors[appearance];
  const failing = resolved.contrast.filter((check) => !check.passes);
  const savedNames = Object.keys(editor.saved);

  const copy = async () => {
    await navigator.clipboard.writeText(editor.exportText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  const applyImport = () => {
    const errors = editor.importText(importText);
    setImportErrors(errors);
    if (errors === null) setImportText('');
  };
  const uploadFile = async (file: File | undefined) => {
    if (file) setImportText(await file.text());
  };

  return (
    <div data-testid="theme-panel">
      <Section title="Theme" testId="theme-section-theme">
        <SelectInput
          label="Start from"
          value={BUILT_IN_THEMES.some((theme) => theme.name === config.name) ? config.name : ''}
          options={[
            ...(BUILT_IN_THEMES.some((theme) => theme.name === config.name)
              ? []
              : [{ value: '', label: `${config.name} (edited)` }]),
            ...BUILT_IN_THEMES.map((theme) => ({ value: theme.name, label: theme.name })),
          ]}
          onChange={(name) => {
            const preset = BUILT_IN_THEMES.find((theme) => theme.name === name);
            if (preset) editor.replace(preset);
          }}
          testId="theme-preset"
        />
        <div className="flex flex-wrap gap-1.5">
          <SmallButton onClick={editor.reset} testId="theme-reset">
            Reset to default
          </SmallButton>
          <SmallButton onClick={() => void copy()} testId="theme-copy">
            {copied ? 'Copied' : 'Copy JSON'}
          </SmallButton>
          <SmallButton
            onClick={() => download(config.name, editor.exportText())}
            testId="theme-download"
          >
            Download
          </SmallButton>
        </div>
      </Section>

      <Section title="Appearance" testId="theme-section-appearance">
        <Segmented
          label="Appearance"
          value={config.appearance}
          options={APPEARANCES}
          onChange={(value) => editor.update({ appearance: value })}
          testId="theme-appearance"
        />
        <p className="text-[11px] text-muted-foreground">
          Showing {appearance}. Role colours below are kept separately for light and dark.
        </p>
      </Section>

      <Section title="Colour" testId="theme-section-colour">
        <Swatches
          label="Accent"
          value={config.accent}
          swatches={ACCENT_SWATCHES}
          onChange={(accent) => editor.update({ accent })}
          testId="theme-accent"
        />
        <Swatches
          label="Neutral (gray)"
          value={config.neutral}
          swatches={NEUTRAL_SWATCHES}
          onChange={(neutral) => editor.update({ neutral })}
          testId="theme-neutral"
        />
        <div className="space-y-2 pt-1" data-testid="theme-roles">
          {ROLE_ROWS.map(({ role, label, token }) => (
            <ColorField
              key={role}
              label={label}
              value={overrides[role] ?? resolved.variables[token] ?? '#000000'}
              overridden={overrides[role] !== undefined}
              onChange={(value) => editor.setColor(appearance, role, value)}
              onReset={() => editor.setColor(appearance, role, null)}
              testId={`theme-role-${role}`}
            />
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Changing one colour re-derives its tints and foregrounds; text stays readable.
        </p>
        <div data-testid="theme-contrast">
          {failing.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">
              Contrast: all {resolved.contrast.length} checks pass (WCAG AA).
            </p>
          ) : (
            <ul className="space-y-0.5 text-[11px] text-danger">
              {failing.map((check) => (
                <li key={check.label}>
                  {check.label}: {check.ratio.toFixed(2)}:1, needs {check.minimum}:1
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section title="Radius" testId="theme-section-radius">
        <Segmented
          label="Border radius"
          value={config.radius}
          options={RADII}
          onChange={(radius) => editor.update({ radius })}
          testId="theme-radius"
        />
        <p className="text-[11px] text-muted-foreground">
          Full makes buttons and inputs pills; cards and tables stay rounded, never pills.
        </p>
      </Section>

      <Section title="Scaling" testId="theme-section-scaling">
        <Segmented
          label="Scaling"
          value={config.scaling}
          options={SCALES}
          onChange={(scaling) => editor.update({ scaling })}
          testId="theme-scaling"
        />
        <p className="text-[11px] text-muted-foreground">
          Scales spacing and text through tokens. Sizes written in pixels (some chart marks) do not
          scale.
        </p>
      </Section>

      <Section title="Panel background" testId="theme-section-panel">
        <Segmented
          label="Panel background"
          value={config.panelBackground}
          options={PANELS}
          onChange={(panelBackground) => editor.update({ panelBackground })}
          testId="theme-panel-background"
        />
        <p className="text-[11px] text-muted-foreground">
          Applies to cards and popovers. Chart tooltips stay solid so figures stay readable.
        </p>
      </Section>

      <Section title="Typography" testId="theme-section-typography">
        <Segmented
          label="Font family"
          value={config.typography.fontFamily}
          options={FAMILIES}
          onChange={(fontFamily) => editor.updateTypography({ fontFamily })}
          testId="theme-font-family"
        />
        <Segmented
          label="Base size"
          value={config.typography.baseSize}
          options={BASE_SIZES}
          onChange={(baseSize) => editor.updateTypography({ baseSize })}
          testId="theme-base-size"
        />
        <Segmented
          label="Heading size"
          value={config.typography.headingScale}
          options={HEADINGS}
          onChange={(headingScale) => editor.updateTypography({ headingScale })}
          testId="theme-heading-scale"
        />
        <Segmented
          label="Body weight"
          value={config.typography.bodyWeight}
          options={BODY_WEIGHTS}
          onChange={(bodyWeight) => editor.updateTypography({ bodyWeight })}
          testId="theme-body-weight"
        />
        <Segmented
          label="Heading weight"
          value={config.typography.headingWeight}
          options={HEADING_WEIGHTS}
          onChange={(headingWeight) => editor.updateTypography({ headingWeight })}
          testId="theme-heading-weight"
        />
        <Segmented
          label="Line height"
          value={config.typography.lineHeight}
          options={LINE_HEIGHTS}
          onChange={(lineHeight) => editor.updateTypography({ lineHeight })}
          testId="theme-line-height"
        />
      </Section>

      <Section title="Import CSS" testId="theme-section-css" open={false}>
        <ImportCss imported={importedCss} onChange={onImportedCssChange} />
      </Section>

      <Section title="Save and import" testId="theme-section-manage" open={false}>
        <div className="flex gap-1.5">
          <div className="min-w-0 flex-1">
            <TextInput
              label="Save as"
              value={saveName}
              placeholder="Theme name"
              onChange={setSaveName}
              testId="theme-save-name"
            />
          </div>
          <div className="self-end">
            <SmallButton
              onClick={() => {
                editor.save(saveName);
                setSaveName('');
              }}
              disabled={saveName.trim() === ''}
              testId="theme-save"
            >
              Save
            </SmallButton>
          </div>
        </div>
        {savedNames.length > 0 ? (
          <ul className="space-y-1" data-testid="theme-saved">
            {savedNames.map((name) => (
              <li key={name} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate">{name}</span>
                <span className="flex gap-1">
                  <SmallButton
                    onClick={() => editor.replace(editor.saved[name] ?? config)}
                    testId={`theme-saved-apply-${name}`}
                  >
                    Apply
                  </SmallButton>
                  <SmallButton
                    onClick={() => editor.remove(name)}
                    testId={`theme-saved-delete-${name}`}
                  >
                    Delete
                  </SmallButton>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <label className="block space-y-1">
          <span className="text-xs font-medium">Import a theme (JSON)</span>
          <textarea
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
            data-testid="theme-import-text"
            rows={5}
            className="w-full rounded-md border border-border bg-background p-2 font-mono text-[11px]"
          />
        </label>
        <input
          type="file"
          accept="application/json,.json"
          aria-label="Choose a theme file"
          onChange={(event) => void uploadFile(event.target.files?.[0])}
          data-testid="theme-import-file"
          className="w-full text-[11px]"
        />
        <SmallButton
          onClick={applyImport}
          disabled={importText.trim() === ''}
          testId="theme-import"
        >
          Apply imported theme
        </SmallButton>
        {importErrors ? (
          <ul
            className="list-disc space-y-0.5 pl-4 text-[11px] text-danger"
            role="alert"
            data-testid="theme-import-errors"
          >
            {importErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}
      </Section>
    </div>
  );
};
