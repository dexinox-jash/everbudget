/**
 * Animated Button Component
 * Button with Framer Motion effects
 */

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit' | 'reset';
  icon?: ReactNode;
}

export const AnimatedButton = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  disabled = false,
  loading = false,
  type = 'button',
  icon,
}: AnimatedButtonProps) => {
  const baseStyles = 'relative inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-colors';
  
  const variants = {
    primary: 'bg-primary-500 text-navy-950 hover:bg-primary-400 disabled:bg-primary-500/50',
    secondary: 'bg-coral-500 text-white hover:bg-coral-400 disabled:bg-coral-500/50',
    outline: 'border-2 border-border bg-transparent hover:bg-accent text-foreground',
    ghost: 'bg-transparent hover:bg-accent text-foreground',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };
  
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
        />
      )}
      {!loading && icon}
      {children}
    </motion.button>
  );
};

export default AnimatedButton;
