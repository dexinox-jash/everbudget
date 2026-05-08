/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ============================================
      // AURORA GLASS DESIGN SYSTEM - COLOR PALETTE
      // ============================================
      colors: {
        // Background hierarchy (temperature-based)
        void: '#020202',
        surface: '#0A0A0F',
        elevated: '#12121A',
        floating: '#1A1A25',

        // Glass opacities (white layers)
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

        // Chart/data visualization colors
        chart: {
          cyan: '#00F5FF',
          rose: '#FF006E',
          lime: '#B8FF00',
          orange: '#FF9F1C',
          purple: '#9B5DE5',
        },

        // Text hierarchy (temperature-based)
        aurora: {
          text: {
            primary: '#FFFFFF',
            secondary: 'rgba(255,255,255,0.72)',
            tertiary: 'rgba(255,255,255,0.48)',
            inverse: '#020202',
          },
        },

        // Semantic colors for shadcn/ui compatibility
        border: 'rgba(255,255,255,0.06)',
        input: 'rgba(255,255,255,0.08)',
        ring: '#00F5FF',
        background: '#0A0A0F',
        foreground: '#FFFFFF',

        // Destructive (using spending colors)
        destructive: {
          DEFAULT: '#FF6B6B',
          foreground: '#FFFFFF',
        },

        // Muted states
        muted: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          foreground: 'rgba(255,255,255,0.48)',
        },

        // Accent states
        accent: {
          DEFAULT: 'rgba(255,255,255,0.12)',
          foreground: '#FFFFFF',
        },

        // Popover/dropdown
        popover: {
          DEFAULT: '#12121A',
          foreground: '#FFFFFF',
        },

        // Card backgrounds
        card: {
          DEFAULT: '#12121A',
          foreground: '#FFFFFF',
        },
      },

      // ============================================
      // BACKDROP FILTER VALUES
      // ============================================
      backdropBlur: {
        'aurora': '24px',
        'aurora-lg': '32px',
        'aurora-xl': '48px',
      },

      backdropSaturate: {
        'aurora': '180%',
      },

      // ============================================
      // BORDER RADIUS
      // ============================================
      borderRadius: {
        'card': '24px',
        'nav': '32px',
        'button': '16px',
        'input': '12px',
        'pill': '9999px',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ============================================
      // TYPOGRAPHY
      // ============================================
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['SF Mono', 'SFMono-Regular', 'ui-monospace', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        // Fluid typography scale using clamp()
        'hero': ['clamp(2.5rem, 8vw, 4rem)', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
        'h1': ['clamp(1.5rem, 5vw, 2.5rem)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '600' }],
        'h2': ['clamp(1.25rem, 4vw, 2rem)', { lineHeight: '1.3', letterSpacing: '-0.02em', fontWeight: '600' }],
        'h3': ['clamp(1.125rem, 3vw, 1.5rem)', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '500' }],
        'body': ['clamp(0.875rem, 2vw, 1rem)', { lineHeight: '1.6', letterSpacing: '-0.01em' }],
        'small': ['clamp(0.75rem, 1.5vw, 0.875rem)', { lineHeight: '1.5', letterSpacing: '0' }],
        'xs': ['clamp(0.625rem, 1vw, 0.75rem)', { lineHeight: '1.4', letterSpacing: '0.01em' }],
      },

      // ============================================
      // SPACING SCALE
      // ============================================
      spacing: {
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
      },

      // ============================================
      // BOX SHADOWS
      // ============================================
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
        'glass-lg': '0 16px 48px 0 rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.15)',
        'glass-sm': '0 4px 16px 0 rgba(0, 0, 0, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)',
        'glow-cyan': '0 0 24px rgba(0, 245, 255, 0.3)',
        'glow-rose': '0 0 24px rgba(255, 0, 110, 0.3)',
        'glow-mint': '0 0 24px rgba(0, 255, 163, 0.3)',
        'inner-glow': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
      },

      // ============================================
      // ANIMATIONS
      // ============================================
      animation: {
        // Breathing animation for emphasis
        'breathe': 'breathe 4s ease-in-out infinite',
        
        // Shimmer for loading/skeleton states
        'shimmer': 'shimmer 1.5s infinite',
        
        // Count up for number animations
        'count-up': 'countUp 1.5s ease-out forwards',
        
        // Pulse ring for AI thinking state
        'pulse-ring': 'pulseRing 2s ease-out infinite',
        
        // Mesh gradient morph
        'mesh-gradient': 'meshGradient 20s ease infinite',
        
        // Fade in
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        
        // Slide up
        'slide-up': 'slideUp 0.4s ease-out forwards',
        
        // Scale in
        'scale-in': 'scaleIn 0.3s ease-out forwards',
        
        // Glow pulse
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },

      keyframes: {
        // Breathe: subtle scale pulse
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },

        // Shimmer: diagonal gradient sweep
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },

        // CountUp: number reveal animation
        countUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },

        // PulseRing: outward ripples
        pulseRing: {
          '0%': { 
            transform: 'scale(0.8)', 
            opacity: '1',
            boxShadow: '0 0 0 0 rgba(0, 245, 255, 0.4)'
          },
          '70%': { 
            transform: 'scale(1)', 
            opacity: '0.5',
            boxShadow: '0 0 0 20px rgba(0, 245, 255, 0)'
          },
          '100%': { 
            transform: 'scale(0.8)', 
            opacity: '1',
            boxShadow: '0 0 0 0 rgba(0, 245, 255, 0)'
          },
        },

        // MeshGradient: slow color position morph
        meshGradient: {
          '0%, 100%': { 
            backgroundPosition: '0% 50%',
            filter: 'hue-rotate(0deg)'
          },
          '25%': { 
            backgroundPosition: '50% 100%',
            filter: 'hue-rotate(5deg)'
          },
          '50%': { 
            backgroundPosition: '100% 50%',
            filter: 'hue-rotate(0deg)'
          },
          '75%': { 
            backgroundPosition: '50% 0%',
            filter: 'hue-rotate(-5deg)'
          },
        },

        // FadeIn: opacity reveal
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },

        // SlideUp: translate reveal
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },

        // ScaleIn: scale reveal
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },

        // GlowPulse: glowing effect
        glowPulse: {
          '0%, 100%': { 
            boxShadow: '0 0 12px rgba(0, 245, 255, 0.2)'
          },
          '50%': { 
            boxShadow: '0 0 24px rgba(0, 245, 255, 0.5)'
          },
        },
      },

      // ============================================
      // TRANSITIONS
      // ============================================
      transitionDuration: {
        'aurora': '300ms',
        'aurora-slow': '500ms',
      },

      transitionTimingFunction: {
        'aurora': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'aurora-bounce': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },

      // ============================================
      // BACKGROUND IMAGES
      // ============================================
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
        'gradient-spending': 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)',
        'gradient-income': 'linear-gradient(135deg, #00FFA3 0%, #B8FF00 100%)',
        'gradient-mesh': 'radial-gradient(at 40% 20%, rgba(0, 245, 255, 0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(255, 0, 110, 0.1) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(0, 255, 163, 0.1) 0px, transparent 50%), radial-gradient(at 80% 50%, rgba(184, 255, 0, 0.08) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(0, 128, 255, 0.1) 0px, transparent 50%)',
        'shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
      },

      // ============================================
      // Z-INDEX SCALE
      // ============================================
      zIndex: {
        'background': '-1',
        'base': '0',
        'dropdown': '100',
        'sticky': '200',
        'fixed': '300',
        'modal-backdrop': '400',
        'modal': '500',
        'popover': '600',
        'tooltip': '700',
        'toast': '800',
      },
    },
  },

  // ============================================
  // PLUGINS
  // ============================================
  plugins: [
    require('tailwindcss-animate'),
    
    // Custom plugin for Aurora utilities
    function({ addUtilities, theme }) {
      const newUtilities = {
        // Glass effect utilities
        '.glass': {
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.06)',
        },
        '.glass-strong': {
          background: 'rgba(255, 255, 255, 0.12)',
          backdropFilter: 'blur(32px) saturate(180%)',
          WebkitBackdropFilter: 'blur(32px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        },
        '.glass-subtle': {
          background: 'rgba(255, 255, 255, 0.04)',
          backdropFilter: 'blur(16px) saturate(180%)',
          WebkitBackdropFilter: 'blur(16px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.04)',
        },
        
        // Text gradient utilities
        '.text-gradient-primary': {
          background: 'linear-gradient(135deg, #00F5FF 0%, #0080FF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        },
        '.text-gradient-spending': {
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FF006E 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        },
        '.text-gradient-income': {
          background: 'linear-gradient(135deg, #00FFA3 0%, #B8FF00 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        },

        // Inner glow line
        '.inner-glow::before': {
          content: '""',
          position: 'absolute',
          top: '0',
          left: '0',
          right: '0',
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
        },

        // Hide scrollbar
        '.hide-scrollbar': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
        '.hide-scrollbar::-webkit-scrollbar': {
          display: 'none',
        },

        // GPU acceleration
        '.gpu': {
          transform: 'translateZ(0)',
          willChange: 'transform',
        },
      }
      addUtilities(newUtilities)
    },
  ],
}
