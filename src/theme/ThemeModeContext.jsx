import { useEffect, useMemo, useState } from 'react';
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material';
import { buildTheme } from './theme';
import { ThemeModeContext } from '../app/contexts';

const KEY = 'dataserve:theme';

function readPreference() {
  try {
    return localStorage.getItem(KEY) || 'system';
  } catch {
    return 'system';
  }
}

export function ThemeModeProvider({ children }) {
  const [preference, setPreference] = useState(readPreference);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const mode = preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, preference);
    } catch {
      // ignore
    }
    document.documentElement.style.colorScheme = mode;
  }, [preference, mode]);

  const theme = useMemo(() => buildTheme(mode), [mode]);
  const value = useMemo(
    () => ({ mode, preference, setPreference, toggle: () => setPreference(mode === 'dark' ? 'light' : 'dark') }),
    [mode, preference],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}
