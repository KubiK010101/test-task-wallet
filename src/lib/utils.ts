/**
 * Utility functions for the crypto wallet application
 */

import { format, subHours, subDays, subMonths, subYears } from 'date-fns';
import type { TimePeriod, ChartDataPoint } from './types';
import { TIME_PERIOD_CONFIG } from './constants';

/**
 * Format a number as currency (USD)
 */
export function formatCurrency(value: number, showSign = false): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(value));

  if (showSign && value !== 0) {
    return value > 0 ? `+${formatted}` : `-${formatted}`;
  }

  return value < 0 ? `-${formatted}` : formatted;
}

/**
 * Format a number as percentage
 */
export function formatPercentage(value: number, showSign = true): string {
  const absValue = Math.abs(value);
  const formatted = `${absValue.toFixed(1)}%`;

  if (showSign && value !== 0) {
    return value > 0 ? `+${formatted}` : `-${formatted}`;
  }

  return formatted;
}

/**
 * Format a number with commas
 */
export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format date based on time period context
 */
export function formatChartDate(timestamp: number, period: TimePeriod): string {
  const date = new Date(timestamp);

  switch (period) {
    case '1H':
    case '6H':
      return format(date, 'h:mm a');
    case '1D':
      return format(date, 'h:mm a');
    case '1W':
      return format(date, 'EEE, MMM d');
    case '1M':
      return format(date, 'MMM d');
    case 'All':
      return format(date, 'MMM yyyy');
    default:
      return format(date, 'MMM d, h:mm a');
  }
}

/**
 * Format date for tooltip display
 */
export function formatTooltipDate(timestamp: number): string {
  return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
}

/**
 * Get the start timestamp for a given time period
 */
export function getStartTimestamp(period: TimePeriod): number {
  const now = new Date();

  switch (period) {
    case '1H':
      return subHours(now, 1).getTime();
    case '6H':
      return subHours(now, 6).getTime();
    case '1D':
      return subDays(now, 1).getTime();
    case '1W':
      return subDays(now, 7).getTime();
    case '1M':
      return subMonths(now, 1).getTime();
    case 'All':
      return subYears(now, 1).getTime();
    default:
      return subDays(now, 1).getTime();
  }
}

/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(
  currentValue: number,
  previousValue: number
): number {
  if (previousValue === 0) return 0;
  return ((currentValue - previousValue) / previousValue) * 100;
}

/**
 * Parse token balance from string with decimals
 */
export function parseTokenBalance(balance: string, decimals: number): number {
  if (!balance || balance === '0') return 0;
  const divisor = Math.pow(10, decimals);
  return parseFloat(balance) / divisor;
}

/**
 * Convert Wei to Ether
 */
export function weiToEther(wei: string): number {
  if (!wei || wei === '0') return 0;
  return parseFloat(wei) / Math.pow(10, 18);
}

/**
 * Truncate address for display
 */
export function truncateAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/**
 * Generate mock chart data for demo purposes
 * In production, this would be replaced with actual historical data
 */
export function generateMockChartData(
  period: TimePeriod,
  baseValue: number,
  volatility = 0.05
): ChartDataPoint[] {
  const config = TIME_PERIOD_CONFIG[period];
  const intervalMs = config.intervalMinutes * 60 * 1000;
  const startTimestamp = getStartTimestamp(period);
  const now = Date.now();

  const points: ChartDataPoint[] = [];
  let currentValue = baseValue * (1 - volatility * Math.random());

  for (let timestamp = startTimestamp; timestamp <= now; timestamp += intervalMs) {
    // Add some random walk volatility
    const change = (Math.random() - 0.45) * volatility * currentValue;
    currentValue = Math.max(currentValue + change, 0);

    points.push({
      timestamp,
      date: new Date(timestamp).toISOString(),
      value: currentValue,
      formattedDate: formatChartDate(timestamp, period),
    });
  }

  // Ensure the last point matches current time approximately
  if (points.length > 0) {
    points[points.length - 1].timestamp = now;
    points[points.length - 1].value = baseValue;
  }

  return points;
}

/**
 * Calculate chart statistics from data points
 */
export function calculateChartStats(points: ChartDataPoint[]): {
  totalChange: number;
  percentageChange: number;
  isPositive: boolean;
  minValue: number;
  maxValue: number;
} {
  if (points.length < 2) {
    return {
      totalChange: 0,
      percentageChange: 0,
      isPositive: true,
      minValue: 0,
      maxValue: 0,
    };
  }

  const firstValue = points[0].value;
  const lastValue = points[points.length - 1].value;
  const totalChange = lastValue - firstValue;
  const percentageChange = calculatePercentageChange(lastValue, firstValue);

  const values = points.map((p) => p.value);

  return {
    totalChange,
    percentageChange,
    isPositive: totalChange >= 0,
    minValue: Math.min(...values),
    maxValue: Math.max(...values),
  };
}

/**
 * Debounce function for performance optimization
 */
export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
}

/**
 * Validate Ethereum address format
 */
export function isValidEthereumAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validate amount string
 */
export function isValidAmount(amount: string): boolean {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0;
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry utility for API calls
 */
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  delayMs = 1000
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < maxAttempts) {
        await sleep(delayMs * attempt);
      }
    }
  }

  throw lastError;
}
