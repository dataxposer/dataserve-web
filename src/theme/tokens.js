// theme/colors.js
export const colorTokens = {
  // Dark Blue Theme Colors
  brand: {
    primary: {
      50: '#e6f7ff',
      100: '#b3e0ff',
      200: '#80caff',
      300: '#4db5ff',
      400: '#1a9fff',
      500: '#0077e6',
      600: '#005cb3',
      700: '#004080',
      800: '#00264d',
      900: '#001433',
    },
    gradient: {
      primary: 'linear-gradient(135deg, #001433 0%, #00264d 50%, #0077e6 100%)',
      subtle: 'linear-gradient(135deg, #00264d 0%, #004080 100%)',
      accent: 'linear-gradient(135deg, #0077e6 0%, #4db5ff 100%)',
    },
  },

  // Light Theme
  light: {
    background: {
      main: '#f8fafc',
      paper: '#ffffff',
      elevated: '#f1f5f9',
    },
    text: {
      primary: '#0f172a',
      secondary: '#475569',
      disabled: '#94a3b8',
    },
    border: {
      light: '#e2e8f0',
      main: '#cbd5e1',
    },
  },

  // Dark Theme
  dark: {
    background: {
      main: '#0a1929',
      paper: '#112240',
      elevated: '#1a365d',
    },
    text: {
      primary: '#e2e8f0',
      secondary: '#a0aec0',
      disabled: '#718096',
    },
    border: {
      light: '#2d3748',
      main: '#4a5568',
    },
  },
};

// Helper function to get theme-aware colors
export const getThemeColors = (mode) => {
  const colors = colorTokens[mode];
  const brand = colorTokens.brand;
  
  return {
    ...colors,
    brand,
    // Common color combinations
    getButtonColors: (variant = 'primary') => {
      const variants = {
        primary: {
          background: brand.gradient.accent,
          color: mode === 'dark' ? '#ffffff' : '#ffffff',
          hover: {
            background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
          },
        },
        outlined: {
          background: 'transparent',
          color: brand.primary[500],
          border: `2px solid ${brand.primary[500]}`,
          hover: {
            background: `${brand.primary[500]}15`,
          },
        },
      };
      return variants[variant];
    },
  };
};

// Export individual helpers
export const getPrimaryColor = (shade = 500) => colorTokens.brand.primary[shade];
export const getGradient = (name = 'primary') => colorTokens.brand.gradient[name];