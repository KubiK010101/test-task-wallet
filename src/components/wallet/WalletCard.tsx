'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import Image from 'next/image';
import {
  getWalletData,
  getPortfolioData,
  getProfitLossData,
} from '@/actions/wallet';
import { DepositModal } from './DepositModal';
import { WithdrawModal } from './WithdrawModal';
import { BUTTON_VARIANTS, CARD_VARIANTS } from '@/lib/constants';
import { useDataMode } from '@/lib/DataModeContext';
import type { WalletData, PortfolioData, ProfitLossData, WalletCardProps } from '@/lib/types';

// Mock data for demo
const MOCK_DATA = {
  portfolioExcludingUSDC: 3361.42,
  usdcPlusPortfolio: 0.01,
  usdcBalance: 984.42,
  profitLoss: 23.43,
  profitLossPercent: 5.2,
};

const STORAGE_KEY_NAME = 'wallet_name';
const STORAGE_KEY_AVATAR = 'wallet_avatar';
const DEFAULT_AVATAR = '/icons/avatar.png';

export function WalletCard({ walletName: initialWalletName = 'My Wallet', joinDate = 'Joined Nov 2025' }: WalletCardProps) {
  const { useMockData } = useDataMode();

  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [profitLoss, setProfitLoss] = useState<ProfitLossData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);

  // Editable state
  const [walletName, setWalletName] = useState(initialWalletName);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameValue, setEditNameValue] = useState(initialWalletName);
  const [avatarSrc, setAvatarSrc] = useState(DEFAULT_AVATAR);
  const [isAvatarHovered, setIsAvatarHovered] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Check if avatar is custom (not default)
  const isCustomAvatar = avatarSrc !== DEFAULT_AVATAR;

  // Load saved data from localStorage
  useEffect(() => {
    const savedName = localStorage.getItem(STORAGE_KEY_NAME);
    const savedAvatar = localStorage.getItem(STORAGE_KEY_AVATAR);

    if (savedName) {
      setWalletName(savedName);
      setEditNameValue(savedName);
    }
    if (savedAvatar) {
      setAvatarSrc(savedAvatar);
    }
  }, []);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const fetchData = useCallback(async () => {
    if (useMockData) {
      setIsLoading(false);
      return;
    }

    try {
      const [wallet, portfolio, pl] = await Promise.all([
        getWalletData(),
        getPortfolioData(),
        getProfitLossData('1D'),
      ]);

      setWalletData(wallet);
      setPortfolioData(portfolio);
      setProfitLoss(pl);
    } catch (error) {
      console.error('Failed to fetch wallet data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [useMockData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData, useMockData]);

  // Handle name edit
  const handleStartEditName = () => {
    setEditNameValue(walletName);
    setIsEditingName(true);
  };

  const handleSaveName = () => {
    const trimmedName = editNameValue.trim();
    if (trimmedName) {
      setWalletName(trimmedName);
      localStorage.setItem(STORAGE_KEY_NAME, trimmedName);
    }
    setIsEditingName(false);
  };

  const handleCancelEditName = () => {
    setEditNameValue(walletName);
    setIsEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      handleCancelEditName();
    }
  };

  // Handle avatar change
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setAvatarSrc(result);
        localStorage.setItem(STORAGE_KEY_AVATAR, result);
      };
      reader.readAsDataURL(file);
    }
  };

  const displayData = useMockData
    ? {
        portfolioExcludingUSDC: MOCK_DATA.portfolioExcludingUSDC,
        usdcPlusPortfolio: MOCK_DATA.usdcPlusPortfolio,
        usdcBalance: MOCK_DATA.usdcBalance,
        profitLoss: MOCK_DATA.profitLoss,
        profitLossPercent: MOCK_DATA.profitLossPercent,
        isPositive: MOCK_DATA.profitLoss >= 0,
      }
    : {
        portfolioExcludingUSDC: portfolioData?.portfolioExcludingUSDC ?? 0,
        usdcPlusPortfolio: portfolioData?.usdcPlusPortfolio ?? 0,
        usdcBalance: portfolioData?.usdcBalance ?? 0,
        profitLoss: profitLoss?.absoluteChange ?? 0,
        profitLossPercent: profitLoss?.percentChange ?? 0,
        isPositive: (profitLoss?.absoluteChange ?? 0) >= 0,
      };

  return (
    <>
      <motion.div
        className="wallet-card"
        initial={CARD_VARIANTS.initial}
        animate={CARD_VARIANTS.animate}
        transition={{ duration: 0.3 }}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          border: '1px solid #E5E5E5',
          padding: '20px',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '19px',
          position: 'relative',
          fontFamily: "'Euclid Circular A', sans-serif",
        }}
      >
        {/* Hidden file input for avatar */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* Top Section - Profile & Portfolio */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '45px',
          }}
        >
          {/* Left - Avatar & Name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Avatar with edit overlay - clickable */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAvatarClick}
              onMouseEnter={() => setIsAvatarHovered(true)}
              onMouseLeave={() => setIsAvatarHovered(false)}
              style={{
                position: 'relative',
                width: '40px',
                height: '40px',
                cursor: 'pointer',
              }}
            >
              <Image
                src={avatarSrc}
                alt="Wallet avatar"
                width={40}
                height={40}
                style={{
                  borderRadius: '80px',
                  objectFit: 'cover',
                  width: '40px',
                  height: '40px',
                }}
                unoptimized={avatarSrc.startsWith('data:')}
              />
              {/* Gallery edit overlay icon - show always for default, on hover for custom */}
              <AnimatePresence>
                {(!isCustomAvatar || isAvatarHovered) && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      width: '16px',
                      height: '16px',
                    }}
                  >
                    <Image
                      src="/icons/gallery-edit-icon.svg"
                      alt=""
                      width={16}
                      height={16}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Name & Date */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {isEditingName ? (
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={editNameValue}
                    onChange={(e) => setEditNameValue(e.target.value)}
                    onBlur={handleSaveName}
                    onKeyDown={handleNameKeyDown}
                    style={{
                      fontSize: '16px',
                      fontWeight: 500,
                      color: '#000000',
                      letterSpacing: '-0.02em',
                      lineHeight: '1.268',
                      border: '1px solid #FF5100',
                      borderRadius: '4px',
                      padding: '2px 6px',
                      outline: 'none',
                      fontFamily: "'Euclid Circular A', sans-serif",
                      width: '120px',
                    }}
                  />
                ) : (
                  <span
                    style={{
                      fontSize: '16px',
                      fontWeight: 500,
                      color: '#000000',
                      letterSpacing: '-0.02em',
                      lineHeight: '1.268',
                    }}
                  >
                    {walletName}
                  </span>
                )}
                <motion.button
                  whileHover={BUTTON_VARIANTS.hover}
                  whileTap={BUTTON_VARIANTS.tap}
                  onClick={handleStartEditName}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '14px',
                    height: '14px',
                  }}
                  aria-label="Edit wallet name"
                >
                  <Image src="/icons/edit-icon.svg" alt="Edit" width={14} height={14} />
                </motion.button>
              </div>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 400,
                  color: '#868686',
                  letterSpacing: '-0.02em',
                  lineHeight: '1.268',
                }}
              >
                {joinDate}
              </span>
            </div>
          </div>

          {/* Right - Portfolio Values */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            {/* Portfolio (Not USDC) */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 400,
                  color: '#868686',
                  letterSpacing: '-0.02em',
                  lineHeight: '1.268',
                }}
              >
                Portfolio ( Not USDC )
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#000000',
                    letterSpacing: '-0.02em',
                    lineHeight: '1.268',
                  }}
                >
                  <NumberFlow
                    value={displayData.portfolioExcludingUSDC}
                    format={{ style: 'currency', currency: 'USD' }}
                    transformTiming={{ duration: 500, easing: 'ease-out' }}
                  />
                </span>
              </div>
            </div>

            {/* Vertical Divider */}
            <div style={{ width: '1px', height: '24px', backgroundColor: '#E5E5E5' }} />

            {/* USDC + Portfolio */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <span
                style={{
                  fontSize: '12px',
                  fontWeight: 400,
                  color: '#868686',
                  letterSpacing: '-0.02em',
                  lineHeight: '1.268',
                }}
              >
                USDC + Portfolio
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Image
                  src="/icons/usdc-icon.svg"
                  alt="USDC"
                  width={24}
                  height={24}
                  style={{ borderRadius: '60px' }}
                />
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#000000',
                    letterSpacing: '-0.02em',
                    lineHeight: '1.268',
                  }}
                >
                  <NumberFlow
                    value={displayData.usdcPlusPortfolio}
                    format={{ style: 'currency', currency: 'USD' }}
                    transformTiming={{ duration: 500, easing: 'ease-out' }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Balance Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span
            style={{
              fontSize: '40px',
              fontWeight: 400,
              color: '#000000',
              letterSpacing: '-0.02em',
              lineHeight: '1.268',
            }}
          >
            <NumberFlow
              value={displayData.usdcBalance}
              format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              transformTiming={{ duration: 500, easing: 'ease-out' }}
              suffix=" USDC"
            />
          </span>

          {/* Performance Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: '#3CAB68',
                letterSpacing: '-0.02em',
                lineHeight: '1.268',
              }}
            >
              <NumberFlow
                value={displayData.profitLoss}
                format={{ style: 'currency', currency: 'USD', signDisplay: 'always' }}
                transformTiming={{ duration: 500, easing: 'ease-out' }}
              />
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <Image
                src="/icons/arrow-up-green.svg"
                alt=""
                width={12}
                height={12}
              />
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#3CAB68',
                  letterSpacing: '-0.02em',
                  lineHeight: '1.268',
                }}
              >
                {displayData.profitLossPercent.toFixed(1)}%
              </span>
            </div>

            <span
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: '#868686',
                letterSpacing: '-0.02em',
                lineHeight: '1.268',
              }}
            >
              Today
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <motion.button
            whileHover={BUTTON_VARIANTS.hover}
            whileTap={BUTTON_VARIANTS.tap}
            whileDrag={BUTTON_VARIANTS.drag}
            onClick={() => setDepositModalOpen(true)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '7px 12px',
              height: '44px',
              backgroundColor: '#FF5100',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: '-0.02em',
              lineHeight: '1.268',
            }}
          >
            <Image src="/icons/import-icon.svg" alt="" width={20} height={20} />
            Deposit
          </motion.button>

          <motion.button
            whileHover={BUTTON_VARIANTS.hover}
            whileTap={BUTTON_VARIANTS.tap}
            whileDrag={BUTTON_VARIANTS.drag}
            onClick={() => setWithdrawModalOpen(true)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '7px 12px',
              height: '44px',
              backgroundColor: '#F8F8F8',
              color: '#000000',
              border: '1px solid #E1E1E1',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: '-0.02em',
              lineHeight: '1.268',
            }}
          >
            <Image src="/icons/export-icon.svg" alt="" width={20} height={20} />
            Withdraw
          </motion.button>
        </div>

        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
              }}
            >
              <div className="loading-spinner" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Modals */}
      <DepositModal
        isOpen={depositModalOpen}
        onClose={() => setDepositModalOpen(false)}
        type="deposit"
        balance={displayData.usdcBalance}
      />

      <WithdrawModal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        type="withdraw"
        balance={displayData.usdcBalance}
      />
    </>
  );
}

export default WalletCard;
