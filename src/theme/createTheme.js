import { createTheme } from '@mui/material/styles';
import { colorTokens } from './tokens';

export function buildTheme(mode) {
  const colors = colorTokens[mode];

  return createTheme({
    palette: {
      mode,
      primary: {
        main: colors.primary,
      },
      background: {
        default: colors.background,
        paper: colors.surface,
      },
      text: {
        primary: colors.textPrimary,
        secondary: colors.textSecondary,
      },
    },
    typography: {
      fontFamily: `'Inter', 'Roboto', sans-serif`,
      h1: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
    },
    shape: {
      borderRadius: 12,
    },
  });
}
