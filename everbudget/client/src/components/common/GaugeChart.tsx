/**
 * Animated Gauge Chart
 * Circular progress gauge with Framer Motion
 */

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface GaugeChartProps {
  value: number;
  maxValue: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
}

export const GaugeChart = ({
  value,
  maxValue,
  size = 240,
  strokeWidth = 16,
  label = 'Left to spend',
  sublabel,
  color = '#00E5FF',
}: GaugeChartProps) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const halfCircumference = circumference / 2;
  const center = size / 2;
  
  const percentage = Math.min(Math.max(value / maxValue, 0), 1);
  const strokeDashoffset = halfCircumference * (1 - percentage);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value), 100);
    return () => clearTimeout(timer);
  }, [value]);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };
  
  return (
    <div className="relative" style={{ width: size, height: size * 0.7 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
        {/* Background track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
          strokeLinecap="round"
          strokeDasharray={`${halfCircumference} ${circumference}`}
          transform={`rotate(180, ${center}, ${center})`}
        />
        
        {/* Progress arc */}
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${halfCircumference} ${circumference}`}
          initial={{ strokeDashoffset: halfCircumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          transform={`rotate(180, ${center}, ${center})`}
          style={{ filter: `drop-shadow(0 0 10px ${color}50)` }}
        />
      </svg>
      
      {/* Center text */}
      <div className="absolute bottom-0 left-0 right-0 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <span className="text-4xl font-display font-bold text-foreground">
            {formatCurrency(animatedValue)}
          </span>
        </motion.div>
        <p className="text-sm text-muted-foreground mt-1">{label}</p>
        {sublabel && (
          <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>
        )}
      </div>
    </div>
  );
};

export default GaugeChart;
