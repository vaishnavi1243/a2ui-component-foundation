import { useCallback, useEffect, useState } from 'react';
import {
  COMPONENT_STYLE_SCHEMA,
  DEFAULT_THEME_CONFIG,
  parseThemeConfig,
  parseThemeJson,
  serializeThemeConfig,
  type ColorRole,
  type ComponentStyleValues,
  type ThemeConfig,
} from '../../src';

const CURRENT_KEY = 'a2ui-playground.theme.current';
const SAVED_KEY = 'a2ui-playground.theme.saved';

const loadCurrent = (): ThemeConfig => {
  const text = localStorage.getItem(CURRENT_KEY);
  const parsed = text === null ? null : parseThemeJson(text);
  return parsed?.ok ? parsed.config : DEFAULT_THEME_CONFIG;
};

const loadSaved = (): Record<string, ThemeConfig> => {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '{}');
    if (typeof raw !== 'object' || raw === null) return {};
    const saved: Record<string, ThemeConfig> = {};
    for (const [name, value] of Object.entries(raw)) {
      const parsed = parseThemeConfig(value);
      if (parsed.ok) saved[name] = parsed.config;
    }
    return saved;
  } catch {
    return {};
  }
};

export interface ThemeEditor {
  config: ThemeConfig;
  saved: Record<string, ThemeConfig>;
  /** The baseline the Reset button restores (the default theme). */
  update: (changes: Partial<ThemeConfig>) => void;
  updateTypography: (changes: Partial<ThemeConfig['typography']>) => void;
  setColor: (appearance: 'light' | 'dark', role: ColorRole, value: string | null) => void;
  setComponentValue: (component: string, key: string, value: string | null) => void;
  clearComponent: (component: string) => void;
  replace: (next: ThemeConfig) => void;
  reset: () => void;
  save: (name: string) => void;
  remove: (name: string) => void;
  /** Applies a pasted or uploaded theme; returns the problems when it is not valid. */
  importText: (text: string) => readonly string[] | null;
  exportText: () => string;
}

/** The playground's theme state: the config being edited, named themes kept in the browser, import and export. */
export const useThemeConfig = (): ThemeEditor => {
  const [config, setConfig] = useState<ThemeConfig>(loadCurrent);
  const [saved, setSaved] = useState<Record<string, ThemeConfig>>(loadSaved);
  useEffect(() => {
    localStorage.setItem(CURRENT_KEY, serializeThemeConfig(config));
  }, [config]);
  useEffect(() => {
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  }, [saved]);

  const update = useCallback(
    (changes: Partial<ThemeConfig>) => setConfig((current) => ({ ...current, ...changes })),
    [],
  );
  const updateTypography = useCallback(
    (changes: Partial<ThemeConfig['typography']>) =>
      setConfig((current) => ({ ...current, typography: { ...current.typography, ...changes } })),
    [],
  );
  const setColor = useCallback(
    (appearance: 'light' | 'dark', role: ColorRole, value: string | null) =>
      setConfig((current) => {
        const next = { ...current.colors[appearance] };
        if (value === null) delete next[role];
        else next[role] = value;
        return { ...current, colors: { ...current.colors, [appearance]: next } };
      }),
    [],
  );
  const setComponentValue = useCallback((component: string, key: string, value: string | null) => {
    if (!(component in COMPONENT_STYLE_SCHEMA)) return;
    setConfig((current) => {
      const values: ComponentStyleValues = { ...current.components[component] };
      if (value === null || value === '') delete values[key];
      else values[key] = value;
      const components = { ...current.components };
      if (Object.keys(values).length === 0) delete components[component];
      else components[component] = values;
      return { ...current, components };
    });
  }, []);
  const clearComponent = useCallback(
    (component: string) =>
      setConfig((current) => {
        const components = { ...current.components };
        delete components[component];
        return { ...current, components };
      }),
    [],
  );
  const save = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (trimmed === '') return;
      setSaved((current) => ({ ...current, [trimmed]: { ...config, name: trimmed } }));
      setConfig((current) => ({ ...current, name: trimmed }));
    },
    [config],
  );
  const remove = useCallback(
    (name: string) =>
      setSaved((current) => {
        const next = { ...current };
        delete next[name];
        return next;
      }),
    [],
  );
  const importText = useCallback((text: string): readonly string[] | null => {
    const parsed = parseThemeJson(text);
    if (!parsed.ok) return parsed.errors;
    setConfig(parsed.config);
    return null;
  }, []);
  return {
    config,
    saved,
    update,
    updateTypography,
    setColor,
    setComponentValue,
    clearComponent,
    replace: setConfig,
    reset: () => setConfig(DEFAULT_THEME_CONFIG),
    save,
    remove,
    importText,
    exportText: () => serializeThemeConfig(config),
  };
};
