/**
 * ============================================
 * AURORA HERO BALANCE CARD
 * Premium Dashboard Centerpiece
 * ============================================
 */

import React, { useState, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Eye, EyeOff, TrendingUp, TrendingDown } from 'lucide-react';
import { glass, auroraColors, auroraTypography } from '@/theme/aurora';

interface AuroraHeroCardProps {
  balance: number;
  currency?: string;
  changePercent?: number;
  changeAmount?: number;
  title?: string;
  subtitle?: string;
}

// Animated mesh gradient background
function MeshGradientBackground() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        borderRadius: 'inherit',
        zIndex: 0,
      }}
    >
      {/* Cyan orb */}
      <motion.div
        animate={{
          x: ['0%', '30%', '0%'],
          y: ['0%', '20%', '0%'],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
        }}
        style={{
          position: 'absolute',
          width: '60%',
          height: '60%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${auroraColors.primary.cyan}30 0%, transparent 70%)`,
          top: '-10%',
          left: '-10%',
          filter: 'blur(40px)',
          willChange: 'transform',
        }}
      />
      
      {/* Rose orb */}
      <motion.div
        animate={{
          x: ['0%', '-20%', '0%'],
          y: ['0%', '30%', '0%'],
          scale: [1, 1.3, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
          delay: 5,
        }}
        style={{
          position: 'absolute',
          width: '50%',
          height: '50%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${auroraColors.spending.rose}25 0%, transparent 70%)`,
          top: '20%',
          right: '-10%',
          filter: 'blur(50px)',
          willChange: 'transform',
        }}
      />
      
      {/* Mint orb */}
      <motion.div
        animate={{
          x: ['0%', '25%', '0%'],
          y: ['0%', '-25%', '0%'],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'linear',
          delay: 10,
        }}
        style={{
          position: 'absolute',
          width: '55%',
          height: '55%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${auroraColors.income.mint}20 0%, transparent 70%)`,
          bottom: '-5%',
          left: '20%',
          filter: 'blur(45px)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}

// Format currency display
function formatCurrency(value: number, currency: string): string {
  return `${currency}${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function AuroraHeroCard({
  balance,
  currency = '$',
  changePercent = 0,
  changeAmount = 0,
  title = 'Total Balance',
  subtitle,
}: AuroraHeroCardProps) {
  const [isVisible, setIsVisible] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  // 3D tilt motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 20 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set((e.clientX - centerX) / rect.width);
    mouseY.set((e.clientY - centerY) / rect.height);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const isPositive = changePercent >= 0;
  const trendColor = isPositive ? auroraColors.income.mint : auroraColors.spending.coral;

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        width: '100%',
        position: 'relative',
        borderRadius: glass.cardStrong.borderRadius,
        overflow: 'hidden',
        transformStyle: 'preserve-3d',
        perspective: 1000,
        rotateX,
        rotateY,
        willChange: 'transform',
      }}
    >
      {/* Glass card base */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: glass.cardStrong.background,
          backdropFilter: glass.cardStrong.backdropFilter,
          WebkitBackdropFilter: glass.cardStrong.backdropFilter,
          border: glass.cardStrong.border,
          borderRadius: 'inherit',
          boxShadow: glass.cardStrong.boxShadow,
          zIndex: 1,
        }}
      />

      {/* Mesh gradient background */}
      <MeshGradientBackground />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2
              style={{
                fontSize: auroraTypography.h3.fontSize,
                fontWeight: 500,
                color: auroraColors.text.secondary,
                margin: 0,
              }}
            >
              {title}
            </h2>
            {subtitle && (
              <span style={{ fontSize: auroraTypography.small.fontSize, color: auroraColors.text.tertiary }}>
                {subtitle}
              </span>
            )}
          </div>
          
          {/* Visibility toggle */}
          <motion.button
            onClick={toggleVisibility}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(16px)',
              border: `1px solid ${auroraColors.glass.border}`,
              borderRadius: 12,
              padding: 10,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: auroraColors.text.primary,
            }}
            aria-label={isVisible ? 'Hide balance' : 'Show balance'}
          >
            {isVisible ? <Eye size={20} /> : <EyeOff size={20} />}
          </motion.button>
        </div>

        {/* Balance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <motion.div
            animate={{
              filter: isVisible ? 'blur(0px)' : 'blur(8px)',
              opacity: isVisible ? 1 : 0.3,
            }}
            transition={{ duration: 0.3 }}
            style={{
              fontFamily: "'SF Mono', 'SFMono-Regular', ui-monospace, monospace",
              fontSize: 'clamp(2.5rem, 8vw, 3.5rem)',
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: auroraColors.text.primary,
            }}
          >
            {isVisible ? formatCurrency(balance, currency) : '••••••'}
          </motion.div>

          {/* Change indicator */}
          {changePercent !== 0 && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                background: 'rgba(255, 255, 255, 0.04)',
                borderRadius: 20,
                border: `1px solid ${auroraColors.glass.border}`,
                width: 'fit-content',
              }}
            >
              {isPositive ? (
                <TrendingUp size={14} color={trendColor} />
              ) : (
                <TrendingDown size={14} color={trendColor} />
              )}
              <span style={{ color: trendColor, fontSize: 13, fontWeight: 600 }}>
                {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
              </span>
              <span style={{ color: auroraColors.text.tertiary, fontSize: 12 }}>
                ({isPositive ? '+' : ''}{formatCurrency(changeAmount, currency)})
              </span>
            </motion.div>
          )}
        </div>

        {/* Quick stats row */}
        <div
          style={{
            display: 'flex',
            gap: 16,
            paddingTop: 16,
            borderTop: `1px solid ${auroraColors.glass.border}`,
          }}
        >
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: auroraColors.text.tertiary, marginBottom: 4 }}>
              Income
            </div>
            <div style={{ fontSize: 15, color: auroraColors.income.mint, fontWeight: 600 }}>
              +$8,450.00
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: auroraColors.text.tertiary, marginBottom: 4 }}>
              Expenses
            </div>
            <div style={{ fontSize: 15, color: auroraColors.spending.coral, fontWeight: 600 }}>
              -$3,210.50
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: auroraColors.text.tertiary, marginBottom: 4 }}>
              Savings
            </div>
            <div style={{ fontSize: 15, color: auroraColors.primary.cyan, fontWeight: 600 }}>
              62%
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default AuroraHeroCard;
