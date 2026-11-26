import { createTheme } from '@mui/material/styles';

// Neutral greys in both modes. The only accent is a restrained blue for actions.
const tokens = {
  light: {
    bg: '#f6f6f7',
    paper: '#ffffff',
    subtle: '#f1f1f3',
    hover: '#ececef',
    border: '#e3e3e7',
    borderStrong: '#cfcfd6',
    text: '#17171a',
    text2: '#55555e',
    muted: '#76767f',
    primary: '#1f5fd6',
    primaryHover: '#1a51b8',
    code: '#f4f4f6',
    success: '#16794a',
    warning: '#a15c07',
    error: '#c0362c',
  },
  dark: {
    bg: '#0d0d0e',
    paper: '#151516',
    subtle: '#1b1b1d',
    hover: '#222225',
    border: '#2a2a2d',
    borderStrong: '#3a3a3f',
    text: '#ececee',
    text2: '#a6a6ae',
    muted: '#7c7c85',
    primary: '#4d8af0',
    primaryHover: '#6a9ef3',
    code: '#111112',
    success: '#3fb47a',
    warning: '#d9a23a',
    error: '#ef6b61',
  },
};

export function buildTheme(mode) {
  const t = tokens[mode];
  const mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  return createTheme({
    palette: {
      mode,
      primary: { main: t.primary, dark: t.primaryHover, contrastText: '#ffffff' },
      success: { main: t.success },
      warning: { main: t.warning },
      error: { main: t.error },
      background: { default: t.bg, paper: t.paper },
      text: { primary: t.text, secondary: t.text2, disabled: t.muted },
      divider: t.border,
      action: { hover: t.hover, selected: t.subtle },
      custom: { subtle: t.subtle, border: t.border, borderStrong: t.borderStrong, muted: t.muted, code: t.code, mono },
    },
    shape: { borderRadius: 6 },
    shadows: Array(25).fill('none'),
    typography: {
      fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: 14,
      h1: { fontSize: '2.75rem', fontWeight: 650, letterSpacing: '-0.025em', lineHeight: 1.1 },
      h2: { fontSize: '2rem', fontWeight: 650, letterSpacing: '-0.02em' },
      h3: { fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.015em' },
      h4: { fontSize: '1.375rem', fontWeight: 600, letterSpacing: '-0.01em' },
      h5: { fontSize: '1.125rem', fontWeight: 600 },
      h6: { fontSize: '0.975rem', fontWeight: 600 },
      subtitle1: { fontSize: '0.95rem', fontWeight: 500 },
      subtitle2: { fontSize: '0.8125rem', fontWeight: 600 },
      body1: { fontSize: '0.9375rem' },
      body2: { fontSize: '0.875rem' },
      caption: { fontSize: '0.75rem', color: t.muted },
      overline: { fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.06em', color: t.muted },
      button: { textTransform: 'none', fontWeight: 500 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { backgroundColor: t.bg, WebkitFontSmoothing: 'antialiased' },
          'code, pre, kbd': { fontFamily: mono },
          // Keep browser autofill from painting inputs yellow/blue.
          'input:-webkit-autofill, input:-webkit-autofill:hover, input:-webkit-autofill:focus': {
            WebkitBoxShadow: `0 0 0 100px ${t.paper} inset`,
            WebkitTextFillColor: t.text,
            caretColor: t.text,
          },
          '::selection': { backgroundColor: mode === 'dark' ? '#2f4a7a' : '#cfe0ff' },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' }, outlined: { borderColor: t.border } },
      },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 6, padding: '6px 14px', lineHeight: 1.5 },
          sizeSmall: { padding: '3px 10px', fontSize: '0.8125rem' },
          outlined: { borderColor: t.borderStrong, color: t.text, '&:hover': { borderColor: t.borderStrong, backgroundColor: t.hover } },
          outlinedError: { color: t.error, borderColor: t.error },
          text: { '&:hover': { backgroundColor: t.hover } },
        },
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 6, '&:hover': { backgroundColor: t.hover } } } },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 4, height: 22, fontSize: '0.75rem', fontWeight: 500 },
          label: { paddingLeft: 7, paddingRight: 7 },
          outlined: { borderColor: t.border },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true, enterDelay: 200 },
        styleOverrides: {
          tooltip: { backgroundColor: mode === 'dark' ? '#ececee' : '#1d1d20', color: mode === 'dark' ? '#17171a' : '#f4f4f5', fontSize: '0.8125rem', lineHeight: 1.45, padding: '8px 10px', maxWidth: 320, fontWeight: 400 },
          arrow: { color: mode === 'dark' ? '#ececee' : '#1d1d20' },
        },
      },
      MuiPopover: { styleOverrides: { paper: { border: `1px solid ${t.border}` } } },
      MuiMenu: { styleOverrides: { paper: { border: `1px solid ${t.border}`, minWidth: 180 } } },
      MuiMenuItem: { styleOverrides: { root: { fontSize: '0.875rem', minHeight: 36 } } },
      MuiDialog: { styleOverrides: { paper: { border: `1px solid ${t.border}` } } },
      MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.0625rem', fontWeight: 600, padding: '18px 24px 8px' } } },
      MuiDialogActions: { styleOverrides: { root: { padding: '12px 24px 18px' } } },
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: mode === 'dark' ? 'rgba(0,0,0,0.7)' : 'rgba(15,15,20,0.35)' }, invisible: { backgroundColor: 'transparent' } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundColor: t.paper, borderColor: t.border } } },
      MuiAppBar: { defaultProps: { elevation: 0, color: 'inherit' }, styleOverrides: { root: { backgroundImage: 'none', backgroundColor: t.paper, borderBottom: `1px solid ${t.border}` } } },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: t.paper,
            '& .MuiOutlinedInput-notchedOutline': { borderColor: t.borderStrong },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: t.muted },
          },
        },
      },
      MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiFormControl: { defaultProps: { size: 'small' } },
      MuiInputLabel: { styleOverrides: { root: { fontSize: '0.875rem' } } },
      MuiFormHelperText: { styleOverrides: { root: { marginLeft: 2 } } },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: t.border, fontSize: '0.875rem', padding: '10px 14px' },
          head: { fontWeight: 600, fontSize: '0.75rem', color: t.muted, backgroundColor: t.subtle, whiteSpace: 'nowrap' },
          sizeSmall: { padding: '7px 12px' },
        },
      },
      MuiTableRow: { styleOverrides: { root: { '&.MuiTableRow-hover:hover': { backgroundColor: t.subtle } } } },
      MuiTabs: { styleOverrides: { root: { minHeight: 40, borderBottom: `1px solid ${t.border}` }, indicator: { height: 2 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', minHeight: 40, padding: '8px 4px', marginRight: 20, minWidth: 0, fontWeight: 500, fontSize: '0.875rem', color: t.text2, '&.Mui-selected': { color: t.text } } } },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 6, fontSize: '0.875rem', alignItems: 'flex-start' },
          standardInfo: { backgroundColor: t.subtle, color: t.text, border: `1px solid ${t.border}`, '& .MuiAlert-icon': { color: t.primary } },
        },
      },
      MuiLinearProgress: { styleOverrides: { root: { borderRadius: 2 } } },
      MuiListItemButton: { styleOverrides: { root: { borderRadius: 6 } } },
      MuiSwitch: { defaultProps: { size: 'small' } },
      MuiCheckbox: { defaultProps: { size: 'small' } },
      MuiRadio: { defaultProps: { size: 'small' } },
      MuiAvatar: { styleOverrides: { root: { fontSize: '0.8125rem', fontWeight: 600 } } },
      MuiSnackbarContent: { styleOverrides: { root: { border: `1px solid ${t.border}` } } },
    },
  });
}
