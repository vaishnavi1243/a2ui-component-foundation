import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { A2uiSurface, RendererKind, basicComponentSchemas, kindOfComponent } from '../src/a2ui';
import {
  Alert,
  AlertTone,
  Button,
  ButtonSize,
  ButtonVariant,
  ThemeProvider,
  resolveTheme,
  styleKeyFor,
} from '../src';
import { SAMPLES, SampleGroup } from '../examples/samples';
import { DESCRIPTIONS } from './descriptions';
import { PropsTable } from './PropsTable';
import { Tabs } from './Tabs';
import { ComponentPanel, OverrideScope } from './theme/ComponentPanel';
import { ComponentScope } from './theme/ComponentScope';
import {
  customRulesToCss,
  scopeSupported,
  type CustomRule,
  type ImportedCss,
} from './theme/scopedCss';
import { useAdoptedSheet } from './theme/useAdoptedSheet';
import { Gallery } from './theme/Gallery';
import { ThemePanel } from './theme/ThemePanel';
import { useThemeConfig } from './theme/useThemeConfig';
import { DOCUMENT, useSurface } from './useSurface';

const GROUPS = Object.values(SampleGroup);
const TABS = [
  { id: 'preview', label: 'Preview' },
  { id: 'code', label: 'Code' },
] as const;
const KIND_LABELS: Record<RendererKind, string> = {
  [RendererKind.Core]: 'Official A2UI',
  [RendererKind.Analytics]: 'Custom: analytics',
  [RendererKind.Extension]: 'Custom: third-party embed',
};
/** The schema the properties table lists: the catalogue document's for custom components, the specification's for official ones. */
const OFFICIAL_SCHEMAS = basicComponentSchemas();
const schemaOf = (component: string): unknown =>
  (DOCUMENT.components as Record<string, unknown>)[component] ?? OFFICIAL_SCHEMAS[component];
const groupHeading = (group: SampleGroup): string =>
  group === SampleGroup.Official ? group : `Custom: ${group}`;
/** Each group gets its own chart colour: a solid edge and a tint behind the label, so the groups read apart at a glance. */
const GROUP_COLOURS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
const groupStyle = (index: number): CSSProperties => {
  const colour = GROUP_COLOURS[index % GROUP_COLOURS.length] ?? 'var(--primary)';
  return {
    borderLeftColor: colour,
    backgroundColor: `color-mix(in oklab, ${colour} 45%, transparent)`,
  };
};
const pretty = (value: unknown): string => JSON.stringify(value, null, 2);

enum View {
  Components = 'components',
  Gallery = 'gallery',
}
enum PanelTab {
  Global = 'global',
  Component = 'component',
}
const VIEWS = [
  { id: View.Components, label: 'Components' },
  { id: View.Gallery, label: 'Theme gallery' },
] as const;
const PANEL_TABS = [
  { id: PanelTab.Global, label: 'Global theme' },
  { id: PanelTab.Component, label: 'Component' },
] as const;
const prefersDark = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches;

/** Browse every component like a docs page: description, Preview and Code tabs, then what it accepts. */
export const App = () => {
  const [selected, setSelected] = useState(0);
  const editor = useThemeConfig();
  const [view, setView] = useState<View>(View.Components);
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelTab, setPanelTab] = useState<PanelTab>(PanelTab.Global);
  const [scope, setScope] = useState<OverrideScope>(OverrideScope.Preview);
  const [tab, setTab] = useState<string>('preview');
  // Free-form styling for the preview: custom rows per component page, and one imported stylesheet for every page.
  const [customRules, setCustomRules] = useState<Record<string, CustomRule[]>>({});
  const [importedCss, setImportedCss] = useState<ImportedCss | null>(null);
  const sample = SAMPLES[selected] ?? SAMPLES[0];
  const [text, setText] = useState(() => pretty(sample?.components ?? []));
  const [log, setLog] = useState<string[]>([]);
  // Drill-down samples: the playground plays the agent, answering a drill click with the next level's surface.
  const [trail, setTrail] = useState<string[]>([]);
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
  }, [text]);
  const drillDown = sample?.drillDown;
  const onAction = useCallback(
    (summary: string) => {
      setLog((previous) => [summary, ...previous].slice(0, 20));
      const drill = (JSON.parse(summary) as { context?: { question?: string } }).context?.question;
      const next = drill === undefined ? undefined : drillDown?.[drill];
      if (!next) return;
      setTrail((previous) => [...previous, textRef.current]);
      setText(pretty(next));
    },
    [drillDown],
  );
  const result = useSurface(text, onAction);
  const resolved = useMemo(() => resolveTheme(editor.config, prefersDark()), [editor.config]);
  // A component override applies to the selected preview only, unless the user chose every instance (or is looking
  // at the gallery, which shows the theme the way an application receives it).
  const providerConfig = useMemo(
    () =>
      view === View.Gallery || scope === OverrideScope.All
        ? editor.config
        : { ...editor.config, components: {} },
    [editor.config, view, scope],
  );

  const choose = (index: number) => {
    setSelected(index);
    setText(pretty(SAMPLES[index]?.components ?? []));
    setLog([]);
    setTrail([]);
    setTab('preview');
  };
  const drillUp = () => {
    const previous = trail[trail.length - 1];
    if (previous === undefined) return;
    setTrail(trail.slice(0, -1));
    setText(previous);
  };
  const component = sample?.component ?? '';
  const rulesHere = useMemo(() => customRules[component] ?? [], [customRules, component]);
  const supported = scopeSupported();
  useAdoptedSheet(supported ? (importedCss?.css ?? null) : null);
  useAdoptedSheet(supported ? customRulesToCss(rulesHere) || null : null);

  return (
    <div
      data-theme="default"
      className="flex h-screen flex-col overflow-hidden bg-background text-foreground"
      data-testid="playground"
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border px-5">
        <span className="text-lg font-semibold tracking-tight">a2ui foundation</span>
        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="View"
            className="flex rounded-md border border-border p-0.5"
            data-testid="playground-view"
          >
            {VIEWS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === view}
                onClick={() => setView(item.id)}
                data-testid={`playground-view-${item.id}`}
                className={
                  item.id === view
                    ? 'rounded border-0 bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground'
                    : 'rounded border-0 bg-transparent px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground'
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <Button
            variant={panelOpen ? ButtonVariant.Default : ButtonVariant.Outline}
            size={ButtonSize.Small}
            onClick={() => setPanelOpen((open) => !open)}
            testId="playground-panel-toggle"
          >
            Theme panel
          </Button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <nav
          className={`w-60 shrink-0 space-y-5 overflow-y-auto border-r border-border p-4 ${view === View.Components ? 'hidden lg:block' : 'hidden'}`}
          data-testid="playground-nav"
        >
          {GROUPS.map((group) => (
            <div key={group}>
              <h2
                className="mb-2 rounded-md border-l-[6px] px-2.5 py-2 text-sm font-extrabold uppercase tracking-wider text-foreground"
                style={groupStyle(GROUPS.indexOf(group))}
                data-testid={`playground-group-${group}`}
              >
                {groupHeading(group)}
              </h2>
              <ul className="space-y-0.5">
                {SAMPLES.map((entry, index) =>
                  entry.group === group ? (
                    <li key={entry.title}>
                      <Button
                        variant={index === selected ? ButtonVariant.Default : ButtonVariant.Ghost}
                        size={ButtonSize.Small}
                        className="w-full min-w-0 justify-start font-normal"
                        onClick={() => choose(index)}
                        testId={`playground-sample-${index}`}
                      >
                        <span className="truncate">{entry.title}</span>
                      </Button>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          ))}
        </nav>
        <div className="min-w-0 flex-1 overflow-y-auto">
          <main className="min-h-full" data-testid="playground-main">
            {view === View.Gallery ? (
              <div className="mx-auto max-w-5xl px-6 py-8">
                <ThemeProvider config={providerConfig}>
                  <Gallery />
                </ThemeProvider>
              </div>
            ) : (
              <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
                <label className="block lg:hidden">
                  <span className="sr-only">Component</span>
                  <select
                    className="w-full rounded-md border border-input bg-background p-2 text-sm"
                    value={selected}
                    onChange={(event) => choose(Number(event.target.value))}
                    data-testid="playground-select"
                  >
                    {GROUPS.map((group) => (
                      <optgroup key={group} label={groupHeading(group).toUpperCase()}>
                        {SAMPLES.map((entry, index) =>
                          entry.group === group ? (
                            <option key={entry.title} value={index}>
                              {entry.title}
                            </option>
                          ) : null,
                        )}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <header className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-medium text-primary">
                    {sample ? (
                      <span
                        className="rounded-md border-l-4 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-foreground"
                        style={groupStyle(GROUPS.indexOf(sample.group))}
                      >
                        {groupHeading(sample.group)}
                      </span>
                    ) : null}
                    {kindOfComponent(component) !== undefined && (
                      <span
                        className="rounded-full border border-border px-2 py-0.5 text-xs font-normal text-muted-foreground"
                        data-testid="playground-kind"
                      >
                        {KIND_LABELS[kindOfComponent(component) ?? RendererKind.Core]}
                      </span>
                    )}
                  </p>
                  <h1
                    className="text-3xl font-semibold tracking-tight"
                    data-testid="playground-title"
                  >
                    {sample?.title}
                  </h1>
                  <p className="max-w-2xl text-muted-foreground">{DESCRIPTIONS[component]}</p>
                </header>
                <Tabs items={TABS} active={tab} onChange={setTab} testId="playground-tabs" />
                {tab === 'preview' ? (
                  <section className="space-y-4" data-testid="playground-preview">
                    {result.error !== null && (
                      <Alert tone={AlertTone.Error} testId="playground-error">
                        {result.error}
                      </Alert>
                    )}
                    {trail.length > 0 && (
                      <div
                        className="flex items-center gap-3 text-sm"
                        data-testid="playground-drill"
                      >
                        <button
                          type="button"
                          className="rounded-md border border-border px-2 py-1 font-medium"
                          onClick={drillUp}
                          data-testid="playground-drill-back"
                        >
                          Back
                        </button>
                        <span className="text-muted-foreground">
                          Drill level {trail.length + 1} of{' '}
                          {Object.keys(drillDown ?? {}).length + 1}
                        </span>
                      </div>
                    )}
                    {result.surface !== null && (
                      <ThemeProvider config={providerConfig}>
                        <div
                          className="rounded-lg border border-border bg-card p-6 text-foreground"
                          data-testid="playground-surface"
                        >
                          <ComponentScope
                            config={editor.config}
                            componentKey={
                              scope === OverrideScope.Preview ? styleKeyFor(component) : null
                            }
                          >
                            <A2uiSurface surface={result.surface} />
                          </ComponentScope>
                        </div>
                      </ThemeProvider>
                    )}
                    <div className="space-y-1">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Actions sent
                      </h3>
                      <pre
                        className="min-h-8 overflow-x-auto rounded-md bg-muted p-3 text-xs"
                        data-testid="playground-actions"
                      >
                        {log.length === 0
                          ? 'none yet; click a follow-up button or a chart bar'
                          : log.join('\n')}
                      </pre>
                    </div>
                  </section>
                ) : (
                  <section className="space-y-2" data-testid="playground-editor">
                    <p className="text-sm text-muted-foreground">
                      The A2UI components of this surface. Edit them and switch back to Preview to
                      see the result.
                    </p>
                    {result.error !== null && (
                      <Alert tone={AlertTone.Error} testId="playground-error">
                        {result.error}
                      </Alert>
                    )}
                    <textarea
                      className="h-[60vh] w-full rounded-lg border border-border bg-muted p-4 font-mono text-xs text-foreground"
                      value={text}
                      spellCheck={false}
                      onChange={(event) => setText(event.target.value)}
                      data-testid="playground-json"
                    />
                  </section>
                )}
                <section className="space-y-3">
                  <h2 className="text-xl font-semibold tracking-tight">Properties</h2>
                  <PropsTable schema={schemaOf(component)} />
                </section>
              </div>
            )}
          </main>
        </div>
        {panelOpen ? (
          <aside
            aria-label="Theme"
            className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-background px-4 md:block"
            data-testid="theme-aside"
          >
            <Tabs
              items={PANEL_TABS}
              active={panelTab}
              onChange={(id) => setPanelTab(id as PanelTab)}
              testId="theme-panel-tabs"
            />
            {panelTab === PanelTab.Global ? (
              <ThemePanel
                editor={editor}
                resolved={resolved}
                importedCss={importedCss}
                onImportedCssChange={setImportedCss}
              />
            ) : (
              <ComponentPanel
                editor={editor}
                component={view === View.Components ? component : null}
                scope={scope}
                onScopeChange={setScope}
                customRules={rulesHere}
                onCustomRulesChange={(rules) =>
                  setCustomRules((previous) => ({ ...previous, [component]: rules }))
                }
              />
            )}
          </aside>
        ) : null}
      </div>
    </div>
  );
};
