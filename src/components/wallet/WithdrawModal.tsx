'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import { withdrawFunds } from '@/actions/wallet';
import { COLORS, BORDER_RADIUS, BUTTON_VARIANTS, formatCurrency, DEFAULT_USDC_ADDRESS } from '@/lib/constants';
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

const LoadingSpinner = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ animation: 'spin 1s linear infinite' }}
  >
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
    <path
      d="M10 2C5.58172 2 2 5.58172 2 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export function WithdrawModal({ isOpen, onClose, balance }: DepositWithdrawModalProps) {
  const [amount, setAmount] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [txHash, setTxHash] = useState('');

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setAddress('');
      setError('');
      setSuccess(false);
      setTxHash('');
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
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
  }, [isOpen, isSubmitting, onClose]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Only allow numbers and decimal point
    if (/^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      setError('');
    }
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress(e.target.value);
    setError('');
  };

  const handleMaxClick = () => {
    setAmount(balance.toString());
  };

  const validateForm = (): boolean => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return false;
    }

    if (parseFloat(amount) > balance) {
      setError('Insufficient balance');
      return false;
    }

    if (!address) {
      setError('Please enter a recipient address');
      return false;
    }

    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      setError('Please enter a valid Ethereum address');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const result = await withdrawFunds(address, amount, DEFAULT_USDC_ADDRESS);

      if (result.success) {
        setSuccess(true);
        setTxHash(result.hash || '');
      } else {
        setError(result.error || 'Transaction failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const numericAmount = parseFloat(amount) || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => !isSubmitting && onClose()}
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
                Withdraw
              </h3>
              <motion.button
                whileHover={BUTTON_VARIANTS.hover}
                whileTap={BUTTON_VARIANTS.tap}
                onClick={() => !isSubmitting && onClose()}
                disabled={isSubmitting}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: isSubmitting ? 0.5 : 1,
                }}
                aria-label="Close modal"
              >
                <CloseIcon />
              </motion.button>
            </div>

            {success ? (
              // Success State
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(60, 171, 104, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}
                >
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M26.6667 8L12 22.6667L5.33334 16"
                      stroke={COLORS.positive}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h4
                  style={{
                    fontSize: '18px',
                    fontWeight: 500,
                    color: COLORS.text.primary,
                    marginBottom: '8px',
                  }}
                >
                  Withdrawal Successful
                </h4>
                <p
                  style={{
                    fontSize: '14px',
                    color: COLORS.text.secondary,
                    marginBottom: '16px',
                  }}
                >
                  Your withdrawal of {formatCurrency(numericAmount)} has been submitted.
                </p>
                {txHash && (
                  <a
                    href={`https://etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '14px',
                      color: COLORS.primary,
                      textDecoration: 'none',
                    }}
                  >
                    View on Etherscan
                  </a>
                )}
                <motion.button
                  whileHover={BUTTON_VARIANTS.hover}
                  whileTap={BUTTON_VARIANTS.tap}
                  onClick={onClose}
                  style={{
                    width: '100%',
                    padding: '14px 24px',
                    backgroundColor: COLORS.primary,
                    color: COLORS.background.white,
                    border: 'none',
                    borderRadius: BORDER_RADIUS.button,
                    fontSize: '16px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    marginTop: '24px',
                  }}
                >
                  Done
                </motion.button>
              </div>
            ) : (
              // Form State
              <form onSubmit={handleSubmit}>
                {/* Amount Input */}
                <div style={{ marginBottom: '16px' }}>
                  <label
                    style={{
                      fontSize: '14px',
                      color: COLORS.text.secondary,
                      display: 'block',
                      marginBottom: '8px',
                    }}
                  >
                    Amount
                  </label>
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="text"
                      value={amount}
                      onChange={handleAmountChange}
                      placeholder="0.00"
                      disabled={isSubmitting}
                      style={{
                        width: '100%',
                        padding: '14px 80px 14px 16px',
                        backgroundColor: COLORS.background.light,
                        border: `1px solid ${error ? COLORS.negative : COLORS.border}`,
                        borderRadius: BORDER_RADIUS.button,
                        fontSize: '16px',
                        color: COLORS.text.primary,
                        outline: 'none',
                        transition: 'border-color 0.2s ease',
                      }}
                      onFocus={(e) => {
                        if (!error) {
                          e.currentTarget.style.borderColor = COLORS.primary;
                        }
                      }}
                      onBlur={(e) => {
                        if (!error) {
                          e.currentTarget.style.borderColor = COLORS.border;
                        }
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        right: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={handleMaxClick}
                        disabled={isSubmitting}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: COLORS.primary,
                          fontSize: '14px',
                          fontWeight: 500,
                          cursor: isSubmitting ? 'not-allowed' : 'pointer',
                          padding: '4px 8px',
                        }}
                      >
                        MAX
                      </button>
                      <span
                        style={{
                          fontSize: '14px',
                          color: COLORS.text.secondary,
                        }}
                      >
                        USDC
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '8px',
                    }}
                  >
                    <span style={{ fontSize: '12px', color: COLORS.text.secondary }}>
                      Available:{' '}
                      <NumberFlow
                        value={balance}
                        format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                      />{' '}
                      USDC
                    </span>
                    {numericAmount > 0 && (
                      <span style={{ fontSize: '12px', color: COLORS.text.secondary }}>
                        ~{formatCurrency(numericAmount)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Address Input */}
                <div style={{ marginBottom: '16px' }}>
                  <label
                    style={{
                      fontSize: '14px',
                      color: COLORS.text.secondary,
                      display: 'block',
                      marginBottom: '8px',
                    }}
                  >
                    Recipient Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={handleAddressChange}
                    placeholder="0x..."
                    disabled={isSubmitting}
                    style={{
                      width: '100%',
                      padding: '14px 16px',
                      backgroundColor: COLORS.background.light,
                      border: `1px solid ${error ? COLORS.negative : COLORS.border}`,
                      borderRadius: BORDER_RADIUS.button,
                      fontSize: '14px',
                      fontFamily: 'monospace',
                      color: COLORS.text.primary,
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                    }}
                    onFocus={(e) => {
                      if (!error) {
                        e.currentTarget.style.borderColor = COLORS.primary;
                      }
                    }}
                    onBlur={(e) => {
                      if (!error) {
                        e.currentTarget.style.borderColor = COLORS.border;
                      }
                    }}
                  />
                </div>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      style={{
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
                        borderRadius: BORDER_RADIUS.button,
                        padding: '12px',
                        marginBottom: '16px',
                      }}
                    >
                      <p
                        style={{
                          fontSize: '14px',
                          color: COLORS.negative,
                          margin: 0,
                        }}
                      >
                        {error}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Warning */}
                <div
                  style={{
                    backgroundColor: 'rgba(255, 81, 0, 0.1)',
                    borderRadius: BORDER_RADIUS.button,
                    padding: '12px',
                    marginBottom: '24px',
                  }}
                >
                  <p
                    style={{
                      fontSize: '12px',
                      color: COLORS.primary,
                      margin: 0,
                    }}
                  >
                    Please double-check the recipient address. Transactions on the blockchain are
                    irreversible.
                  </p>
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  whileHover={!isSubmitting ? BUTTON_VARIANTS.hover : {}}
                  whileTap={!isSubmitting ? BUTTON_VARIANTS.tap : {}}
                  disabled={isSubmitting || !amount || !address}
                  style={{
                    width: '100%',
                    padding: '14px 24px',
                    backgroundColor:
                      isSubmitting || !amount || !address ? COLORS.border : COLORS.primary,
                    color: COLORS.background.white,
                    border: 'none',
                    borderRadius: BORDER_RADIUS.button,
                    fontSize: '16px',
                    fontWeight: 500,
                    cursor: isSubmitting || !amount || !address ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {isSubmitting && <LoadingSpinner />}
                  {isSubmitting ? 'Processing...' : 'Withdraw'}
                </motion.button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default WithdrawModal;
