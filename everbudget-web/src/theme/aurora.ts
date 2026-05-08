/**
 * ============================================
 * AURORA GLASS DESIGN SYSTEM
 * EverBudget Premium Fintech PWA
 * ============================================
 * 
 * Holographic glassmorphism design tokens
 * Temperature-based color hierarchy
 * Fluid typography and spacing
 */

// ============================================
// COLOR PALETTE
// ============================================

export const auroraColors = {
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

  // Primary accent (holographic cyan-blue)
  primary: {
    DEFAULT: '#00F5FF',
    cyan: '#00F5FF',
    blue: '#0080FF',
    foreground: '#020202',
  },

  // Spending accent (coral-rose)
  spending: {
    DEFAULT: '#FF6B6B',
    coral: '#FF6B6B',
    rose: '#FF006E',
    foreground: '#FFFFFF',
  },

  // Income accent (mint-lime)
  income: {
    DEFAULT: '#00FFA3',
    mint: '#00FFA3',
    lime: '#B8FF00',
    foreground: '#020202',
  },

  // Chart/data visualization
  chart: {
    cyan: '#00F5FF',
    rose: '#FF006E',
    lime: '#B8FF00',
    orange: '#FF9F1C',
    purple: '#9B5DE5',
  },

  // Text hierarchy
  text: {
    primary: '#FFFFFF',
    secondary: 'rgba(255,255,255,0.72)',
    tertiary: 'rgba(255,255,255,0.48)',
    inverse: '#020202',
  },

  // Semantic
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

  // Card
  card: {
    DEFAULT: '#12121A',
    foreground: '#FFFFFF',
  },
} as const;

// ============================================
// GLASSMORPHISM PRESETS
// ============================================

export const glass = {
  card: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '24px',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
  },
  cardStrong: {
    background: 'rgba(255, 255, 255, 0.12)',
    backdropFilter: 'blur(32px) saturate(180%)',
    WebkitBackdropFilter: 'blur(32px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '24px',
    boxShadow: '0 16px 48px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
  },
  cardSubtle: {
    background: 'rgba(255, 255, 255, 0.04)',
    backdropFilter: 'blur(16px) saturate(180%)',
    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.04)',
    borderRadius: '24px',
    boxShadow: '0 4px 16px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)',
  },
  button: {
    background: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(16px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '16px',
  },
  nav: {
    background: 'rgba(10, 10, 15, 0.8)',
    backdropFilter: 'blur(24px) saturate(180%)',
    WebkitBackdropFilter: 'blur(24px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '32px',
    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
  },
} as const;

// ============================================
// TYPOGRAPHY
// ============================================

export const auroraTypography = {
  hero: {
    fontSize: 'clamp(2.5rem, 8vw, 4rem)',
    lineHeight: '1.1',
    letterSpacing: '-0.02em',
    fontWeight: 700,
  },
  h1: {
    fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
    lineHeight: '1.2',
    letterSpacing: '-0.02em',
    fontWeight: 600,
  },
  h2: {
    fontSize: 'clamp(1.25rem, 4vw, 2rem)',
    lineHeight: '1.3',
    letterSpacing: '-0.02em',
    fontWeight: 600,
  },
  h3: {
    fontSize: 'clamp(1.125rem, 3vw, 1.5rem)',
    lineHeight: '1.4',
    letterSpacing: '-0.01em',
    fontWeight: 500,
  },
  body: {
    fontSize: 'clamp(0.875rem, 2vw, 1rem)',
    lineHeight: '1.6',
    letterSpacing: '-0.01em',
    fontWeight: 400,
  },
  small: {
    fontSize: 'clamp(0.75rem, 1.5vw, 0.875rem)',
    lineHeight: '1.5',
    fontWeight: 400,
  },
  xs: {
    fontSize: 'clamp(0.625rem, 1vw, 0.75rem)',
    lineHeight: '1.4',
    letterSpacing: '0.01em',
    fontWeight: 400,
  },
} as const;

// ============================================
// SHADOWS
// ============================================

export const auroraShadows = {
  glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
  glassLg: '0 16px 48px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
  glassSm: '0 4px 16px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
  glowCyan: '0 0 24px rgba(0, 245, 255, 0.3)',
  glowRose: '0 0 24px rgba(255, 0, 110, 0.3)',
  glowMint: '0 0 24px rgba(0, 255, 163, 0.3)',
  innerGlow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
} as const;

// ============================================
// GRADIENTS
// ============================================

export const auroraGradients = {
  primary: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
  spending: 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)',
  income: 'linear-gradient(135deg, #00FFA3 0%, #B8FF00 100%)',
  mesh: `radial-gradient(at 40% 20%, rgba(0, 245, 255, 0.15) 0px, transparent 50%), 
         radial-gradient(at 80% 0%, rgba(255, 0, 110, 0.1) 0px, transparent 50%), 
         radial-gradient(at 0% 50%, rgba(0, 255, 163, 0.1) 0px, transparent 50%), 
         radial-gradient(at 80% 50%, rgba(184, 255, 0, 0.08) 0px, transparent 50%), 
         radial-gradient(at 0% 100%, rgba(0, 128, 255, 0.1) 0px, transparent 50%)`,
  textPrimary: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
  textSpending: 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)',
  textIncome: 'linear-gradient(135deg, #00FFA3 0%, #B8FF00 100%)',
} as const;

// ============================================
// ANIMATION
// ============================================

export const auroraAnimation = {
  spring: {
    type: 'spring',
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  },
  springBounce: {
    type: 'spring',
    stiffness: 500,
    damping: 25,
    mass: 0.6,
  },
  easeOut: {
    duration: 0.3,
    ease: [0.16, 1, 0.3, 1],
  },
} as const;

// ============================================
// Z-INDEX SCALE
// ============================================

export const auroraZIndex = {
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
// CSS VARIABLES GENERATOR
// ============================================

export function generateAuroraCSSVariables(): Record<string, string> {
  return {
    // Colors
    '--aurora-void': auroraColors.void,
    '--aurora-surface': auroraColors.surface,
    '--aurora-elevated': auroraColors.elevated,
    '--aurora-floating': auroraColors.floating,
    '--aurora-primary': auroraColors.primary.cyan,
    '--aurora-primary-blue': auroraColors.primary.blue,
    '--aurora-spending': auroraColors.spending.coral,
    '--aurora-spending-rose': auroraColors.spending.rose,
    '--aurora-income': auroraColors.income.mint,
    '--aurora-income-lime': auroraColors.income.lime,
    '--aurora-text-primary': auroraColors.text.primary,
    '--aurora-text-secondary': auroraColors.text.secondary,
    '--aurora-text-tertiary': auroraColors.text.tertiary,
    '--aurora-border': auroraColors.border,
    '--aurora-ring': auroraColors.ring,
    
    // Glass
    '--glass-bg': glass.card.background,
    '--glass-blur': 'blur(24px) saturate(180%)',
    '--glass-border': glass.card.border,
    '--glass-radius': glass.card.borderRadius,
    '--glass-shadow': glass.card.boxShadow,
    
    // Nav
    '--nav-bg': glass.nav.background,
    '--nav-blur': glass.nav.backdropFilter,
    '--nav-border': glass.nav.border,
    '--nav-radius': glass.nav.borderRadius,
    
    // Shadows
    '--shadow-glow-cyan': auroraShadows.glowCyan,
    '--shadow-glow-rose': auroraShadows.glowRose,
    '--shadow-glow-mint': auroraShadows.glowMint,
  };
}

export default {
  colors: auroraColors,
  glass,
  typography: auroraTypography,
  shadows: auroraShadows,
  gradients: auroraGradients,
  animation: auroraAnimation,
  zIndex: auroraZIndex,
};
