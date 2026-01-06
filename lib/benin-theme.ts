// Thème officiel du Bénin - Couleurs nationales

export const beninColors = {
  // Couleurs principales
  green: {
    DEFAULT: '#009e60',
    50: '#e6f7f0',
    100: '#b3e6d1',
    200: '#80d5b2',
    300: '#4dc493',
    400: '#1ab374',
    500: '#009e60',
    600: '#008050',
    700: '#006240',
    800: '#004430',
    900: '#002620',
  },
  yellow: {
    DEFAULT: '#fcd116',
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#fcd116',
    600: '#e5b800',
    700: '#ca9f00',
    800: '#a07d00',
    900: '#755b00',
  },
  red: {
    DEFAULT: '#e8112d',
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#e8112d',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },
};

// Palette pour les graphiques
export const chartColors = [
  beninColors.green[500],
  beninColors.yellow[500],
  beninColors.red[500],
  beninColors.green[600],
  beninColors.yellow[600],
  beninColors.red[600],
  beninColors.green[400],
  beninColors.yellow[400],
];

// Gradients
export const gradients = {
  greenYellow: 'from-benin-green-500 to-benin-yellow-500',
  yellowRed: 'from-benin-yellow-500 to-benin-red-500',
  redGreen: 'from-benin-red-500 to-benin-green-500',
  greenDark: 'from-benin-green-600 to-benin-green-800',
};
