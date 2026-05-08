// Minimal Dark Romance Theme Types

export interface Theme {
  name: string;
  colors: {
    // Primary - Deep Red
    primary: string;
    primaryLight: string;
    primaryDark: string;
    
    // Background - Deep Black variations
    background: string;
    surface: string;
    card: string;
    input: string;
    
    // Text
    text: string;
    textSecondary: string;
    textMuted: string;
    
    // Accents - Minimal supporting colors
    accent: string;
    accentLight: string;
    
    // Functional
    success: string;
    warning: string;
    error: string;
    
    // Gradients
    gradientPrimary: [string, string];
    gradientBackground: [string, string];
    gradientCard: [string, string];
    
    // Border
    border: string;
  };
}
