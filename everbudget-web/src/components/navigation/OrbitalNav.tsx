/**
 * ============================================
 * ORBITAL NAV - AURORA GLASS
 * Floating Bottom Navigation Dock
 * ============================================
 */

import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  Wallet, 
  Tags,
  PieChart, 
  Sparkles,
  BarChart3,
  Upload,
} from 'lucide-react';
import { glass, auroraColors } from '@/theme/aurora';

export type NavItemId = 'home' | 'transactions' | 'categories' | 'budgets' | 'import' | 'insights' | 'analysis' | 'profile';

interface NavItem {
  id: NavItemId;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'transactions', label: 'Flow', icon: Wallet },
  { id: 'categories', label: 'Tags', icon: Tags },
  { id: 'budgets', label: 'Budgets', icon: PieChart },
  { id: 'import', label: 'Import', icon: Upload },
  { id: 'insights', label: 'Insights', icon: Sparkles },
  { id: 'analysis', label: 'Analysis', icon: BarChart3 },
];

interface OrbitalNavProps {
  activeTab: NavItemId;
  onTabChange: (tabId: NavItemId) => void;
  className?: string;
}

function NavItemButton({ 
  item, 
  isActive, 
  onClick,
}: { 
  item: NavItem; 
  isActive: boolean; 
  onClick: () => void;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: '48px',
        height: '52px',
        padding: '4px 6px',
        borderRadius: '12px',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        outline: 'none',
        WebkitTapHighlightColor: 'transparent',
        flex: 1,
        gap: '4px',
      }}
      aria-label={item.label}
      aria-current={isActive ? 'page' : undefined}
      role="tab"
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          style={{
            position: 'absolute',
            top: '6px',
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            background: auroraColors.primary.cyan,
            boxShadow: `0 0 8px ${auroraColors.primary.cyan}`,
          }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
      )}

      {/* Icon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '22px',
          height: '22px',
          color: isActive ? auroraColors.primary.cyan : auroraColors.text.secondary,
          opacity: isActive ? 1 : 0.7,
          transform: isActive ? 'translateY(-2px)' : 'translateY(0)',
          transition: 'all 0.2s ease',
        }}
      >
        <item.icon style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Label */}
      <span
        style={{
          fontSize: '10px',
          fontWeight: isActive ? 600 : 500,
          color: isActive ? auroraColors.primary.cyan : auroraColors.text.tertiary,
          whiteSpace: 'nowrap',
          transition: 'all 0.2s ease',
        }}
      >
        {item.label}
      </span>
    </motion.button>
  );
}

export function OrbitalNav({ activeTab, onTabChange, className = '' }: OrbitalNavProps) {
  const handleTabChange = useCallback((tabId: NavItemId) => {
    if (tabId === activeTab) return;
    onTabChange(tabId);
  }, [activeTab, onTabChange]);

  return (
    <div
      className={className}
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 9999,
        width: 'calc(100% - 32px)',
        maxWidth: '420px',
        minWidth: '300px',
      }}
    >
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-evenly',
          height: '64px',
          padding: '4px 8px',
          background: glass.nav.background,
          backdropFilter: glass.nav.backdropFilter,
          WebkitBackdropFilter: glass.nav.backdropFilter,
          border: glass.nav.border,
          borderRadius: '24px',
          boxShadow: glass.nav.boxShadow,
          overflow: 'visible',
        }}
        role="tablist"
        aria-label="Main navigation"
      >
        {navItems.map((item) => (
          <NavItemButton
            key={item.id}
            item={item}
            isActive={activeTab === item.id}
            onClick={() => handleTabChange(item.id)}
          />
        ))}
      </nav>
    </div>
  );
}

export default OrbitalNav;
