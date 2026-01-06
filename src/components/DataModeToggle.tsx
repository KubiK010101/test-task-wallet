'use client';

import { motion } from 'framer-motion';
import { useDataMode } from '@/lib/DataModeContext';

export function DataModeToggle() {
  const { useMockData, toggleDataMode } = useDataMode();

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: '12px 16px',
        borderRadius: '12px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        zIndex: 1000,
        fontFamily: "'Euclid Circular A', sans-serif",
      }}
    >
      <span
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: !useMockData ? '#FF5100' : '#868686',
          transition: 'color 0.2s ease',
        }}
      >
        Real
      </span>

      {/* Toggle Switch */}
      <motion.button
        onClick={toggleDataMode}
        style={{
          width: '52px',
          height: '28px',
          backgroundColor: useMockData ? '#FF5100' : '#E5E5E5',
          borderRadius: '14px',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          padding: 0,
          transition: 'background-color 0.2s ease',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.div
          animate={{
            x: useMockData ? 26 : 4,
          }}
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 30,
          }}
          style={{
            width: '20px',
            height: '20px',
            backgroundColor: '#FFFFFF',
            borderRadius: '50%',
            position: 'absolute',
            top: '4px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          }}
        />
      </motion.button>

      <span
        style={{
          fontSize: '14px',
          fontWeight: 500,
          color: useMockData ? '#FF5100' : '#868686',
          transition: 'color 0.2s ease',
        }}
      >
        Mock
      </span>
    </div>
  );
}
