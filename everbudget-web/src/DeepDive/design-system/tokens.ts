/**
 * ============================================
 * AURORA GLASS DESIGN SYSTEM - TOKENS
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * TypeScript design tokens for consistent styling
 * across the entire application.
 */

// ============================================
// COLOR TOKENS
// ============================================

/**
 * Aurora Color Palette
 * Temperature-based hierarchy for dark mode UI
 */
export const colors = {
  // Background hierarchy (deepest to elevated)
  void: '#020202',
  surface: '#0A0A0F',
  elevated: '#12121A',
  floating: '#1A1A25',

  // Glass opacities (white overlay layers)
  glass: {
    100: 'rgba(255,255,255,0.04)',
    200: 'rgba(255,255,255,0.08)',
    300: 'rgba(255,255,255,0.12)',
    400: 'rgba(255,255,255,0.18)',
    border: 'rgba(255,255,255,0.06)',
  },

  // Primary accent (holographic cyan-blue gradient)
  primary: {
    cyan: '#00F5FF',
    blue: '#0080FF',
    DEFAULT: '#00F5FF',
    foreground: '#020202',
  },

  // Spending accent (coral-rose gradient)
  spending: {
    coral: '#FF6B6B',
    rose: '#FF006E',
    DEFAULT: '#FF6B6B',
    foreground: '#FFFFFF',
  },

  // Income accent (mint-lime gradient)
  income: {
    mint: '#00FFA3',
    lime: '#B8FF00',
    DEFAULT: '#00FFA3',
    foreground: '#020202',
  },

  // Chart/data visualization
  chart: {
    cyan: '#00F5FF',
    rose: '#FF006E',
    lime: '#B8FF00',
    orange: '#FF9F1C',
    purple: '#9B5DE5',
    palette: ['#00F5FF', '#FF006E', '#B8FF00', '#FF9F1C', '#9B5DE5'] as const,
  },

  // Text hierarchy (temperature-based)
  text: {
    primary: '#FFFFFF',
    secondary: 'rgba(255,255,255,0.72)',
    tertiary: 'rgba(255,255,255,0.48)',
    inverse: '#020202',
  },

  // Semantic colors
  border: 'rgba(255,255,255,0.06)',
  input: 'rgba(255,255,255,0.08)',
  ring: '#00F5FF',
  background: '#0A0A0F',
  foreground: '#FFFFFF',

  // Destructive
  destructive: {
    DEFAULT: '#FF6B6B',
    foreground: '#FFFFFF',
  },

  // Muted
  muted: {
    DEFAULT: 'rgba(255,255,255,0.08)',
    foreground: 'rgba(255,255,255,0.48)',
  },

  // Accent
  accent: {
    DEFAULT: 'rgba(255,255,255,0.12)',
    foreground: '#FFFFFF',
  },

  // Popover
  popover: {
    DEFAULT: '#12121A',
    foreground: '#FFFFFF',
  },

  // Card
  card: {
    DEFAULT: '#12121A',
    foreground: '#FFFFFF',
  },
} as const;

// ============================================
// TYPOGRAPHY TOKENS
// ============================================

/**
 * Font Families
 */
export const fonts = {
  sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'] as const,
  mono: ['SF Mono', 'SFMono-Regular', 'ui-monospace', 'Menlo', 'Monaco', 'Consolas', 'monospace'] as const,
  display: ['Inter', 'system-ui', 'sans-serif'] as const,
} as const;

/**
 * Fluid Typography Scale
 * Uses CSS clamp() for responsive sizing
 */
export const typography = {
  hero: {
    size: 'clamp(2.5rem, 8vw, 4rem)',
    lineHeight: '1.1',
    letterSpacing: '-0.02em',
    fontWeight: 700,
  },
  h1: {
    size: 'clamp(1.5rem, 5vw, 2.5rem)',
    lineHeight: '1.2',
    letterSpacing: '-0.02em',
    fontWeight: 600,
  },
  h2: {
    size: 'clamp(1.25rem, 4vw, 2rem)',
    lineHeight: '1.3',
    letterSpacing: '-0.02em',
    fontWeight: 600,
  },
  h3: {
    size: 'clamp(1.125rem, 3vw, 1.5rem)',
    lineHeight: '1.4',
    letterSpacing: '-0.01em',
    fontWeight: 500,
  },
  body: {
    size: 'clamp(0.875rem, 2vw, 1rem)',
    lineHeight: '1.6',
    letterSpacing: '-0.01em',
    fontWeight: 400,
  },
  small: {
    size: 'clamp(0.75rem, 1.5vw, 0.875rem)',
    lineHeight: '1.5',
    letterSpacing: '0',
    fontWeight: 400,
  },
  xs: {
    size: 'clamp(0.625rem, 1vw, 0.75rem)',
    lineHeight: '1.4',
    letterSpacing: '0.01em',
    fontWeight: 400,
  },
} as const;

/**
 * Letter Spacing Values
 */
export const letterSpacing = {
  tight: '-0.02em',
  normal: '-0.01em',
  wide: '0.01em',
} as const;

// ============================================
// SPACING TOKENS
// ============================================

/**
 * 4px Base Grid Spacing Scale
 */
export const spacing = {
  '0.5': '2px',
  '1': '4px',
  '2': '8px',
  '3': '12px',
  '4': '16px',
  '5': '20px',
  '6': '24px',
  '8': '32px',
  '10': '40px',
  '12': '48px',
  '16': '64px',
  '20': '80px',
  '24': '96px',
} as const;

/**
 * Spacing as numbers (for inline styles if needed)
 */
export const spacingNumbers = {
  '0.5': 2,
  '1': 4,
  '2': 8,
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '8': 32,
  '10': 40,
  '12': 48,
  '16': 64,
  '20': 80,
  '24': 96,
} as const;

// ============================================
// BORDER RADIUS TOKENS
// ============================================

/**
 * Border Radius Scale
 */
export const borderRadius = {
  card: '24px',
  nav: '32px',
  button: '16px',
  input: '12px',
  pill: '9999px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
} as const;

// ============================================
// SHADOW TOKENS
// ============================================

/**
 * Box Shadows
 */
export const shadows = {
  glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
  glassLg: '0 16px 48px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
  glassSm: '0 4px 16px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
  glowCyan: '0 0 24px rgba(0, 245, 255, 0.3)',
  glowRose: '0 0 24px rgba(255, 0, 110, 0.3)',
  glowMint: '0 0 24px rgba(0, 255, 163, 0.3)',
  innerGlow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
} as const;

// ============================================
// ANIMATION TOKENS
// ============================================

/**
 * Animation Durations
 */
export const animationDurations = {
  fast: '150ms',
  normal: '300ms',
  slow: '500ms',
  slower: '1000ms',
  breathe: '4000ms',
  shimmer: '1500ms',
  meshGradient: '20000ms',
} as const;

/**
 * Animation Timing Functions
 */
export const animationTiming = {
  default: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

/**
 * Animation Keyframe Definitions (for reference)
 */
export const animations = {
  breathe: {
    name: 'breathe',
    duration: '4s',
    timingFunction: 'ease-in-out',
    iterationCount: 'infinite',
  },
  shimmer: {
    name: 'shimmer',
    duration: '1.5s',
    timingFunction: 'linear',
    iterationCount: 'infinite',
  },
  countUp: {
    name: 'countUp',
    duration: '1.5s',
    timingFunction: 'ease-out',
    iterationCount: '1',
    fillMode: 'forwards',
  },
  pulseRing: {
    name: 'pulseRing',
    duration: '2s',
    timingFunction: 'ease-out',
    iterationCount: 'infinite',
  },
  meshGradient: {
    name: 'meshGradient',
    duration: '20s',
    timingFunction: 'ease',
    iterationCount: 'infinite',
  },
  fadeIn: {
    name: 'fadeIn',
    duration: '0.3s',
    timingFunction: 'ease-out',
    iterationCount: '1',
    fillMode: 'forwards',
  },
  slideUp: {
    name: 'slideUp',
    duration: '0.4s',
    timingFunction: 'ease-out',
    iterationCount: '1',
    fillMode: 'forwards',
  },
  scaleIn: {
    name: 'scaleIn',
    duration: '0.3s',
    timingFunction: 'ease-out',
    iterationCount: '1',
    fillMode: 'forwards',
  },
} as const;

// ============================================
// Z-INDEX TOKENS
// ============================================

/**
 * Z-Index Scale
 */
export const zIndex = {
  background: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
} as const;

// ============================================
// BACKDROP FILTER TOKENS
// ============================================

/**
 * Backdrop Filter Values
 */
export const backdropFilter = {
  blur: 'blur(24px)',
  blurLg: 'blur(32px)',
  blurXl: 'blur(48px)',
  saturate: 'saturate(180%)',
  full: 'blur(24px) saturate(180%)',
  fullLg: 'blur(32px) saturate(180%)',
} as const;

// ============================================
// GRADIENT TOKENS
// ============================================

/**
 * Gradient Definitions
 */
export const gradients = {
  primary: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
  spending: 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)',
  income: 'linear-gradient(135deg, #00FFA3 0%, #B8FF00 100%)',
  mesh: `radial-gradient(at 40% 20%, rgba(0, 245, 255, 0.15) 0px, transparent 50%), 
         radial-gradient(at 80% 0%, rgba(255, 0, 110, 0.1) 0px, transparent 50%), 
         radial-gradient(at 0% 50%, rgba(0, 255, 163, 0.1) 0px, transparent 50%), 
         radial-gradient(at 80% 50%, rgba(184, 255, 0, 0.08) 0px, transparent 50%), 
         radial-gradient(at 0% 100%, rgba(0, 128, 255, 0.1) 0px, transparent 50%)`,
  shimmer: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
} as const;

// ============================================
// GLASSMORPHISM TOKENS
// ============================================

/**
 * Glassmorphism Presets
 */
export const glass = {
  card: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(24px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '24px',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
  },
  cardStrong: {
    background: 'rgba(255, 255, 255, 0.12)',
    backdropFilter: 'blur(32px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '24px',
    boxShadow: '0 16px 48px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
  },
  cardSubtle: {
    background: 'rgba(255, 255, 255, 0.04)',
    backdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.04)',
    borderRadius: '24px',
    boxShadow: '0 4px 16px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
  },
  button: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '16px',
    padding: '12px 24px',
  },
  input: {
    background: 'rgba(255, 255, 255, 0.04)',
    backdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '12px',
    padding: '12px 16px',
  },
  nav: {
    background: 'rgba(10, 10, 15, 0.8)',
    backdropFilter: 'blur(24px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '32px',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
  },
} as const;

// ============================================
// TYPE DEFINITIONS
// ============================================

/**
 * Color Token Types
 */
export type ColorToken = keyof typeof colors;
export type GlassOpacity = keyof typeof colors.glass;
export type PrimaryColor = keyof typeof colors.primary;
export type SpendingColor = keyof typeof colors.spending;
export type IncomeColor = keyof typeof colors.income;
export type ChartColor = keyof typeof colors.chart;
export type TextColor = keyof typeof colors.text;

/**
 * Typography Token Types
 */
export type TypographySize = keyof typeof typography;
export type LetterSpacing = keyof typeof letterSpacing;

/**
 * Spacing Token Types
 */
export type SpacingToken = keyof typeof spacing;

/**
 * Border Radius Token Types
 */
export type BorderRadiusToken = keyof typeof borderRadius;

/**
 * Shadow Token Types
 */
export type ShadowToken = keyof typeof shadows;

/**
 * Animation Token Types
 */
export type AnimationToken = keyof typeof animations;
export type AnimationDuration = keyof typeof animationDurations;
export type AnimationTiming = keyof typeof animationTiming;

/**
 * Z-Index Token Types
 */
export type ZIndexToken = keyof typeof zIndex;

/**
 * Gradient Token Types
 */
export type GradientToken = keyof typeof gradients;

/**
 * Glass Token Types
 */
export type GlassToken = keyof typeof glass;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Convert hex color to rgba string
 */
export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Get color with opacity
 */
export function withOpacity(color: string, opacity: number): string {
  if (color.startsWith('#')) {
    return hexToRgba(color, opacity);
  }
  if (color.startsWith('rgba')) {
    return color.replace(/[\d.]+\\s*\\)$/, `${opacity})`);
  }
  if (color.startsWith('rgb')) {
    return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
  }
  return color;
}

/**
 * Create CSS variable string for glass effect
 */
export function createGlassVariables(
  backgroundOpacity: number = 0.08,
  blur: number = 24,
  saturate: number = 180
): Record<string, string> {
  return {
    '--glass-bg': `rgba(255, 255, 255, ${backgroundOpacity})`,
    '--glass-blur': `blur(${blur}px)`,
    '--glass-saturate': `saturate(${saturate}%)`,
    '--glass-border': 'rgba(255, 255, 255, 0.06)',
  };
}

// ============================================
// DEFAULT EXPORT
// ============================================

/**
 * Complete design tokens object
 */
export const tokens = {
  colors,
  fonts,
  typography,
  letterSpacing,
  spacing,
  spacingNumbers,
  borderRadius,
  shadows,
  animationDurations,
  animationTiming,
  animations,
  zIndex,
  backdropFilter,
  gradients,
  glass,
} as const;

export default tokens;
