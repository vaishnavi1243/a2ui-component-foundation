import { useCallback, useMemo, useState } from 'react';
import { A2uiSurface, RendererKind, basicComponentSchemas, kindOfComponent } from '../src/a2ui';
import { Alert, AlertTone, Button, ButtonSize, ButtonVariant } from '../src';
import { SAMPLES, SampleGroup } from '../examples/samples';
import { DESCRIPTIONS } from './descriptions';
import { PropsTable } from './PropsTable';
import { Tabs } from './Tabs';
import { PROJECT_OVERRIDE, THEMES, ThemeName } from './themes';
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
const pretty = (value: unknown): string => JSON.stringify(value, null, 2);

/** Browse every component like a docs page: description, Preview and Code tabs, then what it accepts. */
export const App = () => {
  const [selected, setSelected] = useState(0);
  const [theme, setTheme] = useState<ThemeName>(ThemeName.Default);
  const [override, setOverride] = useState(false);
  const [tab, setTab] = useState<string>('preview');
  const sample = SAMPLES[selected] ?? SAMPLES[0];
  const [text, setText] = useState(() => pretty(sample?.components ?? []));
  const [log, setLog] = useState<string[]>([]);
  const onAction = useCallback(
    (summary: string) => setLog((previous) => [summary, ...previous].slice(0, 20)),
    [],
  );
  const result = useSurface(text, onAction);
  const style = useMemo(() => (override ? PROJECT_OVERRIDE : {}), [override]);

  const choose = (index: number) => {
    setSelected(index);
    setText(pretty(SAMPLES[index]?.components ?? []));
    setLog([]);
    setTab('preview');
  };
  const component = sample?.component ?? '';

  return (
    <div
      data-theme={theme}
      style={style}
      className="flex h-screen flex-col overflow-hidden bg-background text-foreground"
      data-testid="playground"
    >
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border px-5">
        <span className="text-lg font-semibold tracking-tight">a2ui foundation</span>
        <div className="flex items-center gap-4">
          <label className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
            <input
              type="checkbox"
              checked={override}
              onChange={(event) => setOverride(event.target.checked)}
              data-testid="playground-override"
            />
            Project override
          </label>
          <div
            role="group"
            aria-label="Design system"
            className="flex rounded-md border border-border p-0.5"
            data-testid="playground-theme"
          >
            {THEMES.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === theme}
                onClick={() => setTheme(name)}
                data-testid={`playground-theme-${name}`}
                className={
                  name === theme
                    ? 'rounded border-0 bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground'
                    : 'rounded border-0 bg-transparent px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground'
                }
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <nav
          className="hidden w-60 shrink-0 space-y-5 overflow-y-auto border-r border-border p-4 lg:block"
          data-testid="playground-nav"
        >
          {GROUPS.map((group) => (
            <div key={group}>
              <h2 className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
        <main className="min-w-0 flex-1 overflow-y-auto" data-testid="playground-main">
          <div className="mx-auto max-w-4xl space-y-6 px-6 py-8">
            <label className="block lg:hidden">
              <span className="sr-only">Component</span>
              <select
                className="w-full rounded-md border border-input bg-background p-2 text-sm"
                value={selected}
                onChange={(event) => choose(Number(event.target.value))}
                data-testid="playground-select"
              >
                {SAMPLES.map((entry, index) => (
                  <option key={entry.title} value={index}>
                    {groupHeading(entry.group)}: {entry.title}
                  </option>
                ))}
              </select>
            </label>
            <header className="space-y-2">
              <p className="flex items-center gap-2 text-sm font-medium text-primary">
                {sample ? groupHeading(sample.group) : null}
                {kindOfComponent(component) !== undefined && (
                  <span
                    className="rounded-full border border-border px-2 py-0.5 text-xs font-normal text-muted-foreground"
                    data-testid="playground-kind"
                  >
                    {KIND_LABELS[kindOfComponent(component) ?? RendererKind.Core]}
                  </span>
                )}
              </p>
              <h1 className="text-3xl font-semibold tracking-tight" data-testid="playground-title">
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
                {result.surface !== null && (
                  <div className="rounded-lg border border-border bg-card p-6">
                    <A2uiSurface surface={result.surface} />
                  </div>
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
                  The A2UI components of this surface. Edit them and switch back to Preview to see
                  the result.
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
        </main>
      </div>
    </div>
  );
};
