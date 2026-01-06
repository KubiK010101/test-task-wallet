'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getDepositAddress } from '@/actions/wallet';
import { COLORS, BORDER_RADIUS, BUTTON_VARIANTS, formatAddress } from '@/lib/constants';
import type { DepositWithdrawModalProps } from '@/lib/types';

const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18 6L6 18M6 6L18 18"
      stroke={COLORS.text.primary}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CopyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M4 4V2C4 1.44772 4.44772 1 5 1H18C18.5523 1 19 1.44772 19 2V15C19 15.5523 18.5523 16 18 16H16M2 5H15C15.5523 5 16 5.44772 16 6V18C16 18.5523 15.5523 19 15 19H2C1.44772 19 1 18.5523 1 18V6C1 5.44772 1.44772 5 2 5Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.6667 5L7.50001 14.1667L3.33334 10"
      stroke={COLORS.positive}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function DepositModal({ isOpen, onClose, balance }: DepositWithdrawModalProps) {
  const [depositAddress, setDepositAddress] = useState('');
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      getDepositAddress()
        .then((address) => {
          setDepositAddress(address);
        })
        .catch((error) => {
          console.error('Failed to get deposit address:', error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen]);

  const handleCopy = async () => {
    if (depositAddress) {
      try {
        await navigator.clipboard.writeText(depositAddress);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: COLORS.background.white,
              borderRadius: BORDER_RADIUS.card,
              padding: '24px',
              width: '400px',
              maxWidth: 'calc(100% - 32px)',
              margin: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
              }}
            >
              <h3
                style={{
                  fontSize: '20px',
                  fontWeight: 500,
                  color: COLORS.text.primary,
                  margin: 0,
                }}
              >
                Deposit
              </h3>
              <motion.button
                whileHover={BUTTON_VARIANTS.hover}
                whileTap={BUTTON_VARIANTS.tap}
                onClick={onClose}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Close modal"
              >
                <CloseIcon />
              </motion.button>
            </div>

            {/* Content */}
            <div style={{ marginBottom: '24px' }}>
              <p
                style={{
                  fontSize: '14px',
                  color: COLORS.text.secondary,
                  marginBottom: '16px',
                }}
              >
                Send USDC or ETH to your wallet address below to deposit funds.
              </p>

              {/* Address Display */}
              <div
                style={{
                  backgroundColor: COLORS.background.light,
                  borderRadius: BORDER_RADIUS.card,
                  padding: '16px',
                  marginBottom: '16px',
                }}
              >
                <label
                  style={{
                    fontSize: '12px',
                    color: COLORS.text.secondary,
                    display: 'block',
                    marginBottom: '8px',
                  }}
                >
                  Wallet Address
                </label>
                {isLoading ? (
                  <div
                    style={{
                      height: '24px',
                      backgroundColor: COLORS.border,
                      borderRadius: '4px',
                      animation: 'pulse 1.5s infinite',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <code
                      style={{
                        fontSize: '14px',
                        color: COLORS.text.primary,
                        fontFamily: 'monospace',
                        wordBreak: 'break-all',
                      }}
                    >
                      {depositAddress || 'No address configured'}
                    </code>
                    {depositAddress && (
                      <motion.button
                        whileHover={BUTTON_VARIANTS.hover}
                        whileTap={BUTTON_VARIANTS.tap}
                        onClick={handleCopy}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: copied ? COLORS.positive : COLORS.text.secondary,
                        }}
                        aria-label="Copy address"
                      >
                        {copied ? <CheckIcon /> : <CopyIcon />}
                      </motion.button>
                    )}
                  </div>
                )}
              </div>

              {/* Info */}
              <div
                style={{
                  backgroundColor: 'rgba(255, 81, 0, 0.1)',
                  borderRadius: BORDER_RADIUS.card,
                  padding: '12px',
                }}
              >
                <p
                  style={{
                    fontSize: '12px',
                    color: COLORS.primary,
                    margin: 0,
                  }}
                >
                  Only send Ethereum (ETH) or ERC-20 tokens on the Ethereum network. Sending other assets may result in permanent loss.
                </p>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <motion.button
                whileHover={BUTTON_VARIANTS.hover}
                whileTap={BUTTON_VARIANTS.tap}
                onClick={handleCopy}
                disabled={!depositAddress}
                style={{
                  flex: 1,
                  padding: '14px 24px',
                  backgroundColor: depositAddress ? COLORS.primary : COLORS.border,
                  color: COLORS.background.white,
                  border: 'none',
                  borderRadius: BORDER_RADIUS.button,
                  fontSize: '16px',
                  fontWeight: 500,
                  cursor: depositAddress ? 'pointer' : 'not-allowed',
                }}
              >
                {copied ? 'Copied!' : 'Copy Address'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default DepositModal;
