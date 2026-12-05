
import '@/global.css';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#17212B',
    background: '#F5F8FA',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E5F3EC',
    textSecondary: '#687782',
    primary: '#16A36A',
    border: '#E1E9E5',
    glass: 'rgba(255,255,255,0.78)',
  },
  dark: {
    text: '#F5F8FA',
    background: '#101B2D',
    backgroundElement: '#19283D',
    backgroundSelected: '#243D4D',
    textSecondary: '#A8B6C5',
    primary: '#27C989',
    border: '#304357',
    glass: 'rgba(25,40,61,0.82)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
