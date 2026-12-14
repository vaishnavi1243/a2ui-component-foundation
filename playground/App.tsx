import { useCallback, useMemo, useState } from 'react';
import { A2uiSurface } from '../src/a2ui';
import { Alert, AlertTone, Button, ButtonSize, ButtonVariant, Card } from '../src';
import { SAMPLES, SampleGroup } from '../examples/samples';
import { PROJECT_OVERRIDE, THEMES, ThemeName } from './themes';
import { useSurface } from './useSurface';

const GROUPS = Object.values(SampleGroup);
const pretty = (value: unknown): string => JSON.stringify(value, null, 2);

/** Browse every component, switch the design system, edit the A2UI JSON and see it render. */
export const App = () => {
  const [selected, setSelected] = useState(0);
  const [theme, setTheme] = useState<ThemeName>(ThemeName.Default);
  const [override, setOverride] = useState(false);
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
  };

  return (
    <div
      data-theme={theme}
      style={style}
      className="flex h-screen overflow-hidden bg-background text-foreground"
      data-testid="playground"
    >
      <nav
        className="w-64 shrink-0 space-y-4 overflow-y-auto border-r border-border bg-card p-4"
        data-testid="playground-nav"
      >
        <h1 className="text-base font-semibold">A2UI foundation</h1>
        <label className="block text-xs font-medium text-muted-foreground">
          Design system
          <select
            className="mt-1 block w-full rounded-md border border-input bg-background p-2 text-sm text-foreground"
            value={theme}
            onChange={(event) => setTheme(event.target.value as ThemeName)}
            data-testid="playground-theme"
          >
            {THEMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={override}
            onChange={(event) => setOverride(event.target.checked)}
            data-testid="playground-override"
          />
          Apply a project override (chart colours, radius)
        </label>
        {GROUPS.map((group) => (
          <div key={group}>
            <h2 className="mb-1 text-xs font-semibold uppercase text-muted-foreground">{group}</h2>
            <ul className="space-y-1">
              {SAMPLES.map((entry, index) =>
                entry.group === group ? (
                  <li key={entry.title}>
                    <Button
                      variant={index === selected ? ButtonVariant.Default : ButtonVariant.Ghost}
                      size={ButtonSize.Small}
                      className="w-full justify-start"
                      onClick={() => choose(index)}
                      testId={`playground-sample-${index}`}
                    >
                      {entry.title}
                    </Button>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </nav>
      <main className="grid min-w-0 flex-1 content-start gap-4 overflow-y-auto p-6 lg:grid-cols-2">
        <section className="min-w-0 space-y-3" data-testid="playground-preview">
          <h2 className="text-sm font-semibold">Preview ({sample?.component})</h2>
          {result.error !== null && (
            <Alert tone={AlertTone.Error} testId="playground-error">
              {result.error}
            </Alert>
          )}
          {result.surface !== null && (
            <Card>
              <A2uiSurface surface={result.surface} />
            </Card>
          )}
          <h3 className="text-xs font-semibold uppercase text-muted-foreground">Actions sent</h3>
          <pre
            className="min-h-8 overflow-x-auto rounded-md bg-muted p-2 text-xs"
            data-testid="playground-actions"
          >
            {log.length === 0
              ? 'none yet; click a follow-up button or a chart bar'
              : log.join('\n')}
          </pre>
        </section>
        <section className="min-w-0 space-y-2" data-testid="playground-editor">
          <h2 className="text-sm font-semibold">A2UI components (edit to re-render)</h2>
          <textarea
            className="h-[70vh] w-full rounded-md border border-input bg-background p-3 font-mono text-xs text-foreground"
            value={text}
            spellCheck={false}
            onChange={(event) => setText(event.target.value)}
            data-testid="playground-json"
          />
        </section>
      </main>
    </div>
  );
};
