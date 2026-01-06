'use client';

import { WalletCard } from '@/components/wallet';
import { ProfitLossChart } from '@/components/chart';
import { DataModeToggle } from '@/components/DataModeToggle';
import { DataModeProvider } from '@/lib/DataModeContext';

export default function Home() {
  return (
    <DataModeProvider>
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'rgba(255, 81, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px',
        }}
      >
        {/* Data Mode Toggle */}
        <DataModeToggle />

        {/* Container matching Figma Frame 2085662909 */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: '12px',
            width: '1290px',
            alignItems: 'stretch',
          }}
        >
          <WalletCard walletName="My Wallet" joinDate="Joined Nov 2025" />
          <ProfitLossChart initialPeriod="6H" />
        </div>
      </div>
    </DataModeProvider>
  );
}
