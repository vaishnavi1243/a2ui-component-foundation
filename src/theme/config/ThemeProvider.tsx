import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { resolveTheme, type ResolvedTheme } from './resolve';
import { DEFAULT_THEME_CONFIG, type ThemeConfig } from './schema';
import { parseThemeJson, serializeThemeConfig } from './validate';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export interface ThemeContextValue {
  /** The configuration in force. */
  config: ThemeConfig;
  /** Its resolved variables, appearance and contrast report. */
  resolved: ResolvedTheme;
  /** Replaces the whole configuration (calls `onConfigChange`, and updates state when the provider is uncontrolled). */
  setConfig: (next: ThemeConfig) => void;
  /** Changes part of the configuration. */
  updateConfig: (changes: Partial<ThemeConfig>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  /** The theme to apply (controlled). Omit to let the provider hold it, starting from `defaultConfig`. */
  config?: ThemeConfig;
  /** The starting theme when uncontrolled. */
  defaultConfig?: ThemeConfig;
  /** Called with every change made through `useTheme()`. */
  onConfigChange?: (config: ThemeConfig) => void;
  /**
   * Where the theme is applied: `element` (default) wraps the children in an element carrying the variables, so
   * several themes can live on one page; `document` applies them to `<html>`, for a whole-page theme, and renders
   * the children as they are.
   */
  scope?: 'element' | 'document';
  /** Uncontrolled only: keep the theme in `localStorage` under this key, restoring it (validated) on load. */
  storageKey?: string;
  className?: string;
  children?: ReactNode;
}

const usePrefersDark = (): boolean => {
  const [dark, setDark] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DARK_QUERY).matches
      : false,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => setDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return dark;
};

const loadStored = (key: string | undefined): ThemeConfig | null => {
  if (!key || typeof localStorage === 'undefined') return null;
  const text = localStorage.getItem(key);
  if (text === null) return null;
  const parsed = parseThemeJson(text);
  return parsed.ok ? parsed.config : null;
};

/** Writes variables and styles to an element through the style object (no inline `style` attribute is rendered). */
const useApplied = (
  target: () => HTMLElement | null,
  properties: Record<string, string>,
  rootStyle: Record<string, string>,
  colorScheme: string,
  dependencies: readonly unknown[],
) => {
  const applied = useRef<string[]>([]);
  useLayoutEffect(() => {
    const element = target();
    if (!element) return undefined;
    const all = { ...properties, ...rootStyle, 'color-scheme': colorScheme };
    for (const name of applied.current) if (!(name in all)) element.style.removeProperty(name);
    for (const [name, value] of Object.entries(all)) element.style.setProperty(name, value);
    applied.current = Object.keys(all);
    return undefined;
    // `dependencies` carries the resolved theme; the target and style objects are rebuilt on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  useEffect(
    () => () => {
      const element = target();
      if (element) for (const name of applied.current) element.style.removeProperty(name);
      applied.current = [];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
};

/**
 * Applies a theme configuration to everything inside it. Components need no change: they read CSS variables, and this
 * provider sets them (derived colours, radius, scaling, type, panel treatment and component overrides). `system`
 * appearance follows the operating system live. A project can use it with a theme exported from the playground, a
 * built-in theme, or its own config.
 */
export const ThemeProvider = ({
  config: controlled,
  defaultConfig = DEFAULT_THEME_CONFIG,
  onConfigChange,
  scope = 'element',
  storageKey,
  className,
  children,
}: ThemeProviderProps) => {
  const [held, setHeld] = useState<ThemeConfig>(() => loadStored(storageKey) ?? defaultConfig);
  const config = controlled ?? held;
  const prefersDark = usePrefersDark();
  const resolved = useMemo(() => resolveTheme(config, prefersDark), [config, prefersDark]);
  const element = useRef<HTMLDivElement>(null);
  const setConfig = useCallback(
    (next: ThemeConfig) => {
      if (controlled === undefined) {
        setHeld(next);
        if (storageKey && typeof localStorage !== 'undefined')
          localStorage.setItem(storageKey, serializeThemeConfig(next));
      }
      onConfigChange?.(next);
    },
    [controlled, onConfigChange, storageKey],
  );
  const updateConfig = useCallback(
    (changes: Partial<ThemeConfig>) => setConfig({ ...config, ...changes }),
    [config, setConfig],
  );
  useApplied(
    () => (scope === 'document' ? document.documentElement : element.current),
    resolved.variables,
    scope === 'document' ? {} : resolved.rootStyle,
    resolved.appearance,
    [resolved, scope],
  );
  const value = useMemo(
    () => ({ config, resolved, setConfig, updateConfig }),
    [config, resolved, setConfig, updateConfig],
  );
  return (
    <ThemeContext.Provider value={value}>
      {scope === 'document' ? (
        children
      ) : (
        <div
          ref={element}
          className={className}
          data-a2ui-theme=""
          data-appearance={resolved.appearance}
        >
          {children}
        </div>
      )}
    </ThemeContext.Provider>
  );
};

/** The theme in force and the functions to change it. Outside a `ThemeProvider` it throws, so a missing provider is never silent. */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (context === null) throw new Error('useTheme must be used inside a ThemeProvider');
  return context;
};

/** Like `useTheme`, but null outside a provider (for components that work with or without one). */
export const useOptionalTheme = (): ThemeContextValue | null => useContext(ThemeContext);
