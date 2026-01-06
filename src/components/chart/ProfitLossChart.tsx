'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { motion } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import Image from 'next/image';
import { getChartData, getProfitLossData } from '@/actions/wallet';
import { TimePeriodFilter } from './TimePeriodFilter';
import { InteractiveChart } from './InteractiveChart';
import { CARD_VARIANTS } from '@/lib/constants';
import { useDataMode } from '@/lib/DataModeContext';
import type { TimePeriod, ChartDataPoint, ProfitLossData, ProfitLossChartProps } from '@/lib/types';

// Pre-generated realistic chart data for each period
const MOCK_CHART_DATA: Record<TimePeriod, number[]> = {
  '1H': [
    219.15, 217.82, 220.45, 218.90, 215.67, 212.34, 214.89, 218.23, 221.56, 219.78, 222.10, 223.43
  ],
  '6H': [
    198.45, 195.23, 192.78, 189.45, 194.67, 201.23, 197.89, 203.45, 208.12, 204.56,
    199.34, 206.78, 212.45, 209.23, 215.67, 211.89, 218.34, 214.56, 220.12, 216.78,
    222.45, 219.23, 221.89, 223.43
  ],
  '1D': [
    162.34, 158.67, 165.23, 171.89, 168.45, 175.12, 169.78, 178.34, 183.67, 179.23,
    186.89, 182.45, 191.12, 187.78, 195.34, 190.67, 198.23, 203.89, 199.45, 206.12,
    212.78, 208.34, 217.67, 223.43
  ],
  '1W': [
    95.67, 87.23, 78.45, 92.34, 105.67, 98.23, 112.45, 125.67, 118.34, 132.89,
    145.23, 138.67, 152.34, 165.89, 158.23, 171.67, 184.34, 177.89, 191.23, 183.67,
    196.45, 208.34, 201.78, 214.67, 207.23, 219.45, 212.89, 223.43
  ],
  '1M': [
    -42.56, -58.23, -35.67, -12.34, 8.45, -15.78, 25.67, 45.23, 32.89, 58.45,
    78.34, 65.67, 92.23, 112.45, 98.78, 125.34, 145.67, 132.23, 158.89, 175.45,
    162.34, 188.67, 205.23, 192.78, 215.45, 228.34, 212.67, 235.23, 218.89, 223.43
  ],
  'All': [
    -115.67, -98.34, -125.23, -85.67, -110.45, -72.34, -95.23, -58.67, -78.45, -42.34,
    -65.23, -28.67, -48.45, -12.34, -35.23, 8.67, -18.45, 32.34, 15.23, 48.67,
    28.45, 62.34, 45.23, 78.67, 58.45, 92.34, 75.23, 108.67, 88.45, 122.34,
    105.23, 138.67, 118.45, 152.34, 135.23, 168.67, 148.45, 182.34, 165.23, 198.67,
    178.45, 212.34, 195.23, 228.67, 208.45, 242.34, 225.23, 258.67, 238.45, 245.23,
    232.67, 223.43
  ],
};

// Generate chart data points from pre-defined values
function generateMockChartData(period: TimePeriod): ChartDataPoint[] {
  const now = Date.now();
  const values = MOCK_CHART_DATA[period];
  const count = values.length;

  const intervalConfigs: Record<TimePeriod, number> = {
    '1H': 5 * 60 * 1000,
    '6H': 15 * 60 * 1000,
    '1D': 60 * 60 * 1000,
    '1W': 6 * 60 * 60 * 1000,
    '1M': 24 * 60 * 60 * 1000,
    'All': 7 * 24 * 60 * 60 * 1000,
  };

  const interval = intervalConfigs[period];

  return values.map((value, i) => {
    const timestamp = now - (count - 1 - i) * interval;
    const date = new Date(timestamp);

    return {
      timestamp,
      date: date.toISOString(),
      formattedDate: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value,
    };
  });
}

const MOCK_PROFIT_LOSS = 223.43;

const PERIOD_LABELS: Record<TimePeriod, string> = {
  '1H': 'Past Hour',
  '6H': 'Past 6 Hours',
  '1D': 'Past Day',
  '1W': 'Past Week',
  '1M': 'Past Month',
  All: 'All Time',
};

export function ProfitLossChart({ initialPeriod = '6H' }: ProfitLossChartProps) {
  const { useMockData } = useDataMode();

  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(initialPeriod);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [profitLoss, setProfitLoss] = useState<ProfitLossData | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const fetchData = useCallback(async (period: TimePeriod) => {
    setIsLoading(true);

    if (useMockData) {
      // Use mock data
      setChartData(generateMockChartData(period));
      setIsLoading(false);
      return;
    }

    try {
      const [chart, pl] = await Promise.all([
        getChartData(period),
        getProfitLossData(period),
      ]);

      setChartData(chart);
      setProfitLoss(pl);
    } catch (error) {
      console.error('Failed to fetch chart data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [useMockData]);

  useEffect(() => {
    fetchData(selectedPeriod);
  }, [useMockData]);

  const handlePeriodChange = useCallback(
    (period: TimePeriod) => {
      setSelectedPeriod(period);
      startTransition(() => {
        fetchData(period);
      });
    },
    [fetchData]
  );

  const handleChartHover = useCallback((point: ChartDataPoint | null) => {
    setHoveredPoint(point);
  }, []);

  const displayValue = hoveredPoint?.value ?? (useMockData ? MOCK_PROFIT_LOSS : profitLoss?.absoluteChange ?? 0);
  const displayDate = hoveredPoint
    ? new Date(hoveredPoint.timestamp).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : PERIOD_LABELS[selectedPeriod];

  return (
    <motion.div
      initial={CARD_VARIANTS.initial}
      animate={CARD_VARIANTS.animate}
      transition={{ duration: 0.3, delay: 0.1 }}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid #E5E5E5',
        padding: '20px',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        fontFamily: "'Euclid Circular A', sans-serif",
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '3px',
        }}
      >
        {/* Left - Title with icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Image
              src="/icons/arrow-up-gray.svg"
              alt=""
              width={16}
              height={16}
            />
            <span
              style={{
                fontSize: '14px',
                fontWeight: 400,
                color: '#868686',
                letterSpacing: '-0.02em',
                lineHeight: '1.268',
              }}
            >
              Profit/Loss
            </span>
          </div>
          <Image src="/icons/expand-icon.svg" alt="Expand" width={16} height={16} />
        </div>

        {/* Right - Time Period Filter */}
        <TimePeriodFilter
          selectedPeriod={selectedPeriod}
          onPeriodChange={handlePeriodChange}
          disabled={isPending || isLoading}
        />
      </div>

      {/* Value Section with mini chart */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '5px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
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
              value={displayValue}
              format={{
                style: 'currency',
                currency: 'USD',
                signDisplay: 'always',
              }}
              transformTiming={{ duration: 400, easing: 'ease-out' }}
            />
          </span>
          <motion.span
            key={displayDate}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              fontSize: '14px',
              fontWeight: 500,
              color: '#868686',
              letterSpacing: '-0.02em',
              lineHeight: '1.268',
            }}
          >
            {displayDate}
          </motion.span>
        </div>
        {/* Mini chart preview */}
        <Image src="/icons/mini-chart.svg" alt="" width={30} height={20} />
      </div>

      {/* Main Chart - fills remaining space */}
      <div style={{ width: '100%', flex: 1, minHeight: '87.5px' }}>
        <InteractiveChart
          data={chartData}
          onHover={handleChartHover}
          isLoading={isLoading || isPending}
        />
      </div>
    </motion.div>
  );
}

export default ProfitLossChart;
