export const COLORS = {
  primary: '#FF5100',
  primaryHover: '#E64900',
  text: {
    primary: '#000000',
    secondary: '#868686',
  },
  positive: '#3CAB68',
  negative: '#DC2626',
  background: {
    white: '#FFFFFF',
    light: '#F8F8F8',
  },
  border: '#E5E5E5',
} as const;

export const BORDER_RADIUS = {
  card: '8px',
  pill: '70px',
  button: '8px',
} as const;

export const FONT_WEIGHTS = {
  regular: 400,
  medium: 500,
} as const;

export const TIME_PERIODS = ['1H', '6H', '1D', '1W', '1M', 'All'] as const;

export const TIME_PERIOD_MS: Record<string, number> = {
  '1H': 60 * 60 * 1000,
  '6H': 6 * 60 * 60 * 1000,
  '1D': 24 * 60 * 60 * 1000,
  '1W': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000,
  'All': 365 * 24 * 60 * 60 * 1000,
} as const;

export const TIME_PERIOD_CONFIG: Record<string, { intervalMinutes: number; displayLabel: string }> = {
  '1H': { intervalMinutes: 1, displayLabel: 'Past Hour' },
  '6H': { intervalMinutes: 5, displayLabel: 'Past 6 Hours' },
  '1D': { intervalMinutes: 15, displayLabel: 'Past Day' },
  '1W': { intervalMinutes: 60, displayLabel: 'Past Week' },
  '1M': { intervalMinutes: 360, displayLabel: 'Past Month' },
  'All': { intervalMinutes: 1440, displayLabel: 'All Time' },
} as const;

export const CACHE_DURATION_MS = 60 * 1000;

export const ETHERSCAN_API_BASE = 'https://api.etherscan.io/v2/api?chainid=1';

export const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
] as const;

export const DEFAULT_USDC_ADDRESS = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

export const BUTTON_VARIANTS = {
  hover: { scale: 1.02 },
  tap: { scale: 0.98 },
  drag: { scale: 1.05 },
} as const;

export const CARD_VARIANTS = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
} as const;

export const CHART_CONFIG = {
  gradientId: 'profitLossGradient',
  gradientStart: '#FF5100',
  gradientEnd: 'rgba(255, 81, 0, 0.1)',
  strokeWidth: 2,
  animationDuration: 300,
} as const;

export const formatCurrency = (value: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};

export const formatPercent = (value: number, decimals: number = 1): string => {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
};

export const formatAddress = (address: string): string => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};
