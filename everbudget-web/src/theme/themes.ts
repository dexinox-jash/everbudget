import type { Theme } from './types';

// Dark Romance - Minimal Deep Red & Black Theme
export const darkRomanceTheme: Theme = {
  name: 'Dark Romance',
  
  colors: {
    // Primary - Deep Red (main accent)
    primary: '#8B0000',
    primaryLight: '#A52A2A',
    primaryDark: '#4A0000',
    
    // Background - Deep Black variations
    background: '#0A0A0A',
    surface: '#111111',
    card: '#161616',
    input: '#1C1C1C',
    
    // Text - White to gray scale (FIXED for WCAG AA contrast)
    text: '#FFFFFF',
    textSecondary: '#AAAAAA',  // Was #B0B0B0 - better contrast on #161616
    textMuted: '#808080',      // Was #666666 - better contrast on #0A0A0A
    
    // Accents - Rose (minimal supporting color)
    accent: '#CD5C5C',
    accentLight: '#F08080',
    
    // Functional - Minimal palette
    success: '#2E8B57',
    warning: '#DAA520',
    error: '#B22222',
    
    // Gradients - Red to black
    gradientPrimary: ['#8B0000', '#4A0000'] as const,
    gradientBackground: ['#0A0A0A', '#111111'] as const,
    gradientCard: ['#161616', '#1C1C1C'] as const,
    
    // Border - Subtle dark border
    border: '#222222',
  },
};

// Export only this theme
export const theme = darkRomanceTheme;
