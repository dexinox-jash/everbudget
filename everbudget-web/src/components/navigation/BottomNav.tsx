import { useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '@/theme';
import { navEmojis, actionEmojis, aiEmojis } from '@/constants/emojis';

interface NavItem {
  path: string;
  icon: string;
  label: string;
}

// Navigation items (excluding center add button)
const navItems: NavItem[] = [
  { path: '/', icon: navEmojis.dashboard, label: 'Home' },
  { path: '/transactions', icon: navEmojis.transactions, label: 'Transactions' },
  { path: '/budgets', icon: navEmojis.budgets, label: 'Budgets' },
  { path: '/chat', icon: aiEmojis.robot, label: 'AI Chat' },
];

/**
 * Beautiful Bottom Navigation Component for Mobile
 * 
 * Features:
 * - Fixed bottom position with safe area padding
 * - Backdrop blur effect
 * - Center elevated add button with pulse animation
 * - Active state highlighting with primary color
 * - Smooth transitions and scale animations
 * - Dark Romance theme styling
 * - Haptic feedback support
 * - Touch-optimized (44px min targets)
 */
export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [pressedItem, setPressedItem] = useState<string | null>(null);
  const [addPressed, setAddPressed] = useState(false);

  // Check if a nav item is active
  const isActive = useCallback((path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  }, [location.pathname]);

  // Trigger haptic feedback if available
  const triggerHaptic = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }, []);

  // Handle navigation with animation
  const handleNavClick = useCallback((path: string) => {
    triggerHaptic();
    setPressedItem(path);
    
    // Small delay for visual feedback
    setTimeout(() => {
      setPressedItem(null);
      navigate(path);
    }, 100);
  }, [navigate, triggerHaptic]);

  // Handle add button click
  const handleAddClick = useCallback(() => {
    triggerHaptic();
    setAddPressed(true);
    
    setTimeout(() => {
      setAddPressed(false);
      navigate('/add');
    }, 150);
  }, [navigate, triggerHaptic]);

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'center',
        // Hide on desktop (lg breakpoint)
        '@media (min-width: 1024px)': {
          display: 'none',
        },
      } as React.CSSProperties}
    >
      {/* Main Navigation Bar */}
      <div
        style={{
          width: '100%',
          maxWidth: '480px',
          background: `${theme.colors.background}F0`, // 94% opacity
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderTop: `1px solid ${theme.colors.border}`,
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          paddingBottom: 'env(safe-area-inset-bottom, 12px)',
          paddingTop: '8px',
          paddingLeft: '12px',
          paddingRight: '12px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto 1fr 1fr',
          alignItems: 'center',
          gap: '4px',
          // Prevent double-tap zoom on mobile
          touchAction: 'manipulation',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {/* First two nav items */}
        {navItems.slice(0, 2).map((item) => {
          const active = isActive(item.path);
          const pressed = pressedItem === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                padding: '8px 4px',
                minHeight: '56px',
                minWidth: '44px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: active ? theme.colors.primary : theme.colors.textMuted,
                transform: pressed ? 'scale(0.9)' : 'scale(1)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                WebkitTapHighlightColor: 'transparent',
              }}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
            >
              <span
                style={{
                  fontSize: '22px',
                  lineHeight: 1,
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                  transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  filter: active ? 'drop-shadow(0 2px 4px rgba(139, 0, 0, 0.3))' : 'none',
                }}
              >
                {item.icon}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: active ? 600 : 500,
                  lineHeight: 1,
                  opacity: active ? 1 : 0.7,
                  transition: 'all 0.2s ease',
                }}
              >
                {item.label}
              </span>
              {/* Active indicator dot */}
              <span
                style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: theme.colors.primary,
                  marginTop: '2px',
                  opacity: active ? 1 : 0,
                  transform: active ? 'scale(1)' : 'scale(0)',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </button>
          );
        })}

        {/* Center Add Button - Elevated */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            height: '56px',
          }}
        >
          {/* Pulse animation ring */}
          <span
            style={{
              position: 'absolute',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: `radial-gradient(circle, ${theme.colors.primary}40 0%, transparent 70%)`,
              opacity: addPressed ? 1 : 0,
              transform: addPressed ? 'scale(1.5)' : 'scale(0.8)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              pointerEvents: 'none',
            }}
          />
          
          <button
            onClick={handleAddClick}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              border: 'none',
              background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
              boxShadow: addPressed
                ? `0 4px 12px ${theme.colors.primary}60, 0 0 0 4px ${theme.colors.primary}20`
                : `0 4px 16px ${theme.colors.primary}50, 0 8px 24px ${theme.colors.primary}30`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transform: addPressed ? 'scale(0.9)' : 'scale(1) translateY(-8px)',
              transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              WebkitTapHighlightColor: 'transparent',
              position: 'relative',
              zIndex: 2,
            }}
            aria-label="Add transaction"
          >
            <span
              style={{
                fontSize: '28px',
                lineHeight: 1,
                filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))',
              }}
            >
              {actionEmojis.add}
            </span>
          </button>
          
          {/* Add label below button */}
          <span
            style={{
              position: 'absolute',
              bottom: '-2px',
              fontSize: '10px',
              fontWeight: 500,
              color: theme.colors.primary,
              opacity: 0.9,
            }}
          >
            Add
          </span>
        </div>

        {/* Last two nav items */}
        {navItems.slice(2).map((item) => {
          const active = isActive(item.path);
          const pressed = pressedItem === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                padding: '8px 4px',
                minHeight: '56px',
                minWidth: '44px',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: active ? theme.colors.primary : theme.colors.textMuted,
                transform: pressed ? 'scale(0.9)' : 'scale(1)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                WebkitTapHighlightColor: 'transparent',
              }}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
            >
              <span
                style={{
                  fontSize: '22px',
                  lineHeight: 1,
                  transform: active ? 'scale(1.1)' : 'scale(1)',
                  transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  filter: active ? 'drop-shadow(0 2px 4px rgba(139, 0, 0, 0.3))' : 'none',
                }}
              >
                {item.icon}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: active ? 600 : 500,
                  lineHeight: 1,
                  opacity: active ? 1 : 0.7,
                  transition: 'all 0.2s ease',
                }}
              >
                {item.label}
              </span>
              {/* Active indicator dot */}
              <span
                style={{
                  width: '4px',
                  height: '4px',
                  borderRadius: '50%',
                  background: theme.colors.primary,
                  marginTop: '2px',
                  opacity: active ? 1 : 0,
                  transform: active ? 'scale(1)' : 'scale(0)',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

// CSS for any additional animations that can't be done inline
const styles = `
  @keyframes bottomNavPulse {
    0% {
      transform: scale(0.95);
      opacity: 0.8;
    }
    50% {
      transform: scale(1.05);
      opacity: 0.4;
    }
    100% {
      transform: scale(0.95);
      opacity: 0.8;
    }
  }
`;

// Inject styles if not already present
if (typeof document !== 'undefined') {
  const styleId = 'bottom-nav-styles';
  if (!document.getElementById(styleId)) {
    const styleElement = document.createElement('style');
    styleElement.id = styleId;
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
  }
}
