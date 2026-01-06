// Wallet Types
export interface WalletData {
  address: string;
  balance: string;
  balanceUSD: number;
}

export interface TokenBalance {
  contractAddress: string;
  tokenName: string;
  tokenSymbol: string;
  tokenDecimal: string;
  balance: string;
  balanceFormatted: number;
  priceUSD: number;
  valueUSD: number;
}

export interface PortfolioData {
  totalValueUSD: number;
  portfolioExcludingUSDC: number;
  usdcBalance: number;
  usdcPlusPortfolio: number;
  tokens: TokenBalance[];
}

export interface TransactionData {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  gasPrice: string;
  gasUsed: string;
  isError: string;
  tokenSymbol?: string;
  tokenName?: string;
  tokenDecimal?: string;
  contractAddress?: string;
}

export interface PriceHistoryPoint {
  timestamp: number;
  date: string;
  value: number;
  change: number;
  changePercent: number;
}

export interface ProfitLossData {
  currentValue: number;
  previousValue: number;
  absoluteChange: number;
  percentChange: number;
  history: PriceHistoryPoint[];
}

export type TimePeriod = '1H' | '6H' | '1D' | '1W' | '1M' | 'All';

export interface ChartDataPoint {
  timestamp: number;
  date: string;
  formattedDate: string;
  value: number;
}

// API Response Types
export interface EtherscanResponse<T> {
  status: string;
  message: string;
  result: T;
}

export interface EtherscanTransaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  nonce: string;
  blockHash: string;
  from: string;
  to: string;
  value: string;
  gas: string;
  gasPrice: string;
  isError: string;
  txreceipt_status: string;
  input: string;
  contractAddress: string;
  cumulativeGasUsed: string;
  gasUsed: string;
  confirmations: string;
}

export interface EtherscanTokenTransaction extends EtherscanTransaction {
  tokenName: string;
  tokenSymbol: string;
  tokenDecimal: string;
}

// Transfer Types
export interface TransferParams {
  toAddress: string;
  amount: string;
  tokenAddress?: string;
}

export interface TransferResult {
  success: boolean;
  hash?: string;
  error?: string;
}

// Cache Types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// Component Props
export interface WalletCardProps {
  walletName?: string;
  joinDate?: string;
}

export interface ProfitLossChartProps {
  initialPeriod?: TimePeriod;
}

export interface DepositWithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'deposit' | 'withdraw';
  balance: number;
}
