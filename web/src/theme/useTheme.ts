import { useCallback, useEffect, useState } from 'react';

export const THEMES = ['claro', 'escuro', 'amplificador', 'contraste'] as const;
export type Theme = (typeof THEMES)[number];
export type ThemePreference = Theme | 'auto';

const STORAGE_KEY = 'et-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function isPreference(value: string | null): value is ThemePreference {
  return value === 'auto' || THEMES.some((t) => t === value);
}

function readPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isPreference(saved) ? saved : 'claro';
  } catch {
    // localStorage pode estar bloqueado (modo privado): usa o padrão.
    return 'claro';
  }
}

/**
 * Lê/salva a preferência em "et-theme" e aplica data-theme no <html>.
 * "auto" = claro de dia, escuro à noite, seguindo prefers-color-scheme.
 */
export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(readPreference);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(DARK_QUERY).matches);

  // O estado só muda dentro do callback do evento, nunca direto no corpo do effect.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const theme: Theme = preference === 'auto' ? (systemDark ? 'escuro' : 'claro') : preference;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // sem persistência, mas o tema ainda muda nesta sessão
    }
  }, []);

  return { preference, theme, setPreference };
}
