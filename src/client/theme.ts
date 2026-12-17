export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'logfox-theme';

/**
 * Stored choice, else dark, as on logfox.ai. Self-contained (no outside references)
 * because ThemeProvider inlines its source to set the theme before first paint.
 */
export function resolveTheme(storageKey: string): Theme {

    const stored = localStorage.getItem(storageKey);

    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';

}
