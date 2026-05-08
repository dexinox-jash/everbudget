/**
 * Animated Progress Ring
 * Circular progress indicator with icon
 */

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  icon: LucideIcon;
  label: string;
  color?: string;
  delay?: number;
}

export const ProgressRing = ({
  percentage,
  size = 80,
  strokeWidth = 6,
  icon: Icon,
  label,
  color = '#EC5B13',
  delay = 0,
}: ProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  
  const progress = Math.min(Math.max(percentage / 100, 0), 1);
  const strokeDashoffset = circumference * (1 - progress);
  
  const isOverBudget = percentage > 100;
  const displayColor = isOverBudget ? '#EF4444' : color;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      className="flex flex-col items-center"
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          {/* Background */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-muted/20"
          />
          
          {/* Progress */}
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={displayColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, delay: delay + 0.2, ease: 'easeOut' }}
            transform={`rotate(-90, ${center}, ${center})`}
          />
        </svg>
        
        {/* Center icon */}
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ margin: strokeWidth * 2 }}
        >
          <Icon size={size * 0.3} color={displayColor} />
        </div>
      </div>
      
      <div className="mt-3 text-center">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className={`text-xs font-bold ${isOverBudget ? 'text-red-500' : 'text-muted-foreground'}`}>
          {Math.round(percentage)}%
        </p>
      </div>
    </motion.div>
  );
};

export default ProgressRing;
