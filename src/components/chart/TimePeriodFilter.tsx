'use client';

import { motion } from 'framer-motion';
import { TIME_PERIODS, BUTTON_VARIANTS } from '@/lib/constants';
import type { TimePeriod } from '@/lib/types';

interface TimePeriodFilterProps {
  selectedPeriod: TimePeriod;
  onPeriodChange: (period: TimePeriod) => void;
  disabled?: boolean;
}

export function TimePeriodFilter({
  selectedPeriod,
  onPeriodChange,
  disabled = false,
}: TimePeriodFilterProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
      }}
    >
      {TIME_PERIODS.map((period) => {
        const isSelected = selectedPeriod === period;
        return (
          <motion.button
            key={period}
            whileHover={!disabled && !isSelected ? BUTTON_VARIANTS.hover : {}}
            whileTap={!disabled && !isSelected ? BUTTON_VARIANTS.tap : {}}
            onClick={() => !disabled && onPeriodChange(period)}
            disabled={disabled}
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '12px',
              padding: isSelected ? '7px 12px' : '7px 6px',
              height: '24px',
              fontSize: '12px',
              fontWeight: 400,
              letterSpacing: '-0.02em',
              lineHeight: '1.268',
              color: isSelected ? '#FF5100' : '#868686',
              backgroundColor: isSelected ? 'rgba(255, 81, 0, 0.1)' : '#F8F8F8',
              border: 'none',
              borderRadius: '70px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: "'Euclid Circular A', sans-serif",
            }}
            aria-pressed={isSelected}
            aria-label={`Select ${period} time period`}
          >
            {period}
          </motion.button>
        );
      })}
    </div>
  );
}

export default TimePeriodFilter;
