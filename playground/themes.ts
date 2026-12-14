/** The design systems the playground can switch between: each is a file under styles/themes. */
export enum ThemeName {
  Default = 'default',
  Arka = 'arka',
  Midnight = 'midnight',
}

export const THEMES: readonly ThemeName[] = [ThemeName.Default, ThemeName.Arka, ThemeName.Midnight];

/** What a project would put in its own CSS to override tokens, shown applied inline to prove it needs no foundation change. */
export const PROJECT_OVERRIDE: Record<string, string> = {
  '--chart-1': '#d946ef',
  '--chart-2': '#14b8a6',
  '--radius': '1rem',
};
