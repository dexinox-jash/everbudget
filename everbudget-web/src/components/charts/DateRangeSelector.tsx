/**
 * ============================================
 * DATE RANGE SELECTOR
 * Interactive time period selector for charts
 * ============================================
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { auroraColors } from '@/theme/aurora';
import { Calendar } from 'lucide-react';

export type DateRange = '7d' | '30d' | '90d' | '1y' | 'custom';

interface DateRangeSelectorProps {
  value: DateRange;
  onChange: (range: DateRange, startDate?: Date, endDate?: Date) => void;
  customStartDate?: Date;
  customEndDate?: Date;
}

const rangeOptions: { value: DateRange; label: string; days: number }[] = [
  { value: '7d', label: '7 Days', days: 7 },
  { value: '30d', label: '30 Days', days: 30 },
  { value: '90d', label: '3 Months', days: 90 },
  { value: '1y', label: '1 Year', days: 365 },
  { value: 'custom', label: 'Custom', days: 0 },
];

export function DateRangeSelector({
  value,
  onChange,
  customStartDate,
  customEndDate,
}: DateRangeSelectorProps) {
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(
    customStartDate ? formatDateForInput(customStartDate) : formatDateForInput(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
  );
  const [tempEndDate, setTempEndDate] = useState(
    customEndDate ? formatDateForInput(customEndDate) : formatDateForInput(new Date())
  );

  const handleRangeClick = (range: DateRange) => {
    if (range === 'custom') {
      setShowCustomPicker(true);
    } else {
      setShowCustomPicker(false);
      onChange(range);
    }
  };

  const handleCustomApply = () => {
    const start = new Date(tempStartDate);
    const end = new Date(tempEndDate);
    onChange('custom', start, end);
    setShowCustomPicker(false);
  };

  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          display: 'flex',
          gap: '4px',
          padding: '4px',
          background: auroraColors.glass[100],
          borderRadius: '12px',
          border: `1px solid ${auroraColors.glass.border}`,
        }}
      >
        {rangeOptions.map((option) => (
          <motion.button
            key={option.value}
            onClick={() => handleRangeClick(option.value)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: 'none',
              background: value === option.value ? auroraColors.primary.cyan : 'transparent',
              color: value === option.value ? auroraColors.void : auroraColors.text.secondary,
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {option.value === 'custom' && <Calendar size={14} />}
            {option.label}
          </motion.button>
        ))}
      </div>

      {/* Custom date picker */}
      {showCustomPicker && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            background: auroraColors.elevated,
            border: `1px solid ${auroraColors.glass.border}`,
            borderRadius: '16px',
            padding: '16px',
            boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)',
            zIndex: 100,
            minWidth: '280px',
          }}
        >
          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                color: auroraColors.text.secondary,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              Start Date
            </label>
            <input
              type="date"
              value={tempStartDate}
              onChange={(e) => setTempStartDate(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: auroraColors.surface,
                border: `1px solid ${auroraColors.glass.border}`,
                borderRadius: '8px',
                color: auroraColors.text.primary,
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label
              style={{
                display: 'block',
                color: auroraColors.text.secondary,
                fontSize: '12px',
                marginBottom: '6px',
              }}
            >
              End Date
            </label>
            <input
              type="date"
              value={tempEndDate}
              onChange={(e) => setTempEndDate(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: auroraColors.surface,
                border: `1px solid ${auroraColors.glass.border}`,
                borderRadius: '8px',
                color: auroraColors.text.primary,
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setShowCustomPicker(false)}
              style={{
                flex: 1,
                padding: '10px',
                background: 'transparent',
                border: `1px solid ${auroraColors.glass.border}`,
                borderRadius: '8px',
                color: auroraColors.text.secondary,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleCustomApply}
              style={{
                flex: 1,
                padding: '10px',
                background: auroraColors.primary.cyan,
                border: 'none',
                borderRadius: '8px',
                color: auroraColors.void,
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Apply
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default DateRangeSelector;
