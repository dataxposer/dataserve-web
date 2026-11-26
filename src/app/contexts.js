// Context objects and their hooks live in a plain module (no components) so hot
// reloading a provider file never creates a second, mismatched context object.
import { createContext, useContext } from 'react';

export const SessionContext = createContext(null);
export const ThemeModeContext = createContext(null);
export const ToastContext = createContext(() => {});

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}

export function useThemeMode() {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) throw new Error('useThemeMode must be used within ThemeModeProvider');
  return ctx;
}

export const useToast = () => useContext(ToastContext);
