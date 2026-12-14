import { MD3LightTheme } from 'react-native-paper';

export const colors = {
  navy: '#10243A',
  navyLight: '#1C3854',
  green: '#087F5B',
  greenDark: '#066548',
  greenLight: '#E6F3EE',
  gold: '#D8A74A',
  background: '#F3F6F8',
  surface: '#FFFFFF',
  text: '#1F2933',
  muted: '#667788',
  line: '#E1E8ED',
  red: '#C2413A',
  redLight: '#FCEBE9',
};

export const appTheme = {
  ...MD3LightTheme,
  roundness: 14,
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.green,
    secondary: colors.gold,
    background: colors.background,
    surface: colors.surface,
    surfaceVariant: '#EAF0F3',
    onSurface: colors.text,
    onBackground: colors.text,
    outline: colors.line,
    error: colors.red,
  },
};
