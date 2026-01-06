'use server';

import { ethers } from 'ethers';
import {
  WalletData,
  PortfolioData,
  TokenBalance,
  TransactionData,
  ProfitLossData,
  PriceHistoryPoint,
  TimePeriod,
  EtherscanResponse,
  EtherscanTransaction,
  EtherscanTokenTransaction,
  TransferParams,
  TransferResult,
  ChartDataPoint,
} from '@/lib/types';
import {
  ETHERSCAN_API_BASE,
  TIME_PERIOD_MS,
  ERC20_ABI,
} from '@/lib/constants';
import {
  getCachedData,
  setCachedData,
  generateCacheKey,
  invalidateCacheByPrefix,
} from '@/lib/cache';

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || '';
const WALLET_PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY || '';
const WALLET_PUBLIC_KEY = process.env.WALLET_PUBLIC_KEY || '';
const USDC_TOKEN_ADDRESS = process.env.USDC_TOKEN_ADDRESS || '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';

const getProvider = () => {
  const rpcUrl = process.env.RPC_URL || 'https://eth.llamarpc.com';
  return new ethers.JsonRpcProvider(rpcUrl);
};

const getWallet = () => {
  if (!WALLET_PRIVATE_KEY) {
    throw new Error('Wallet private key not configured');
  }
  return new ethers.Wallet(WALLET_PRIVATE_KEY, getProvider());
};

async function fetchEthBalance(address: string): Promise<string> {
  const url = `${ETHERSCAN_API_BASE}&module=account&action=balance&address=${address}&tag=latest&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(url);
  const data: EtherscanResponse<string> = await response.json();

  if (data.status !== '1') {
    throw new Error(data.message || 'Failed to fetch ETH balance');
  }

  return data.result;
}

async function fetchTokenBalances(address: string): Promise<TokenBalance[]> {
  const url = `${ETHERSCAN_API_BASE}&module=account&action=tokentx&address=${address}&page=1&offset=100&sort=desc&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(url);
  const data: EtherscanResponse<EtherscanTokenTransaction[]> = await response.json();

  if (data.status !== '1' || !Array.isArray(data.result)) {
    return [];
  }

  const tokenMap = new Map<string, TokenBalance>();

  for (const tx of data.result) {
    if (!tokenMap.has(tx.contractAddress)) {
      tokenMap.set(tx.contractAddress, {
        contractAddress: tx.contractAddress,
        tokenName: tx.tokenName,
        tokenSymbol: tx.tokenSymbol,
        tokenDecimal: tx.tokenDecimal,
        balance: '0',
        balanceFormatted: 0,
        priceUSD: 0,
        valueUSD: 0,
      });
    }
  }

  const tokens = Array.from(tokenMap.values());
  for (const token of tokens) {
    try {
      const balanceUrl = `${ETHERSCAN_API_BASE}&module=account&action=tokenbalance&contractaddress=${token.contractAddress}&address=${address}&tag=latest&apikey=${ETHERSCAN_API_KEY}`;
      const balanceResponse = await fetch(balanceUrl);
      const balanceData: EtherscanResponse<string> = await balanceResponse.json();

      if (balanceData.status === '1') {
        token.balance = balanceData.result;
        const decimals = parseInt(token.tokenDecimal) || 18;
        token.balanceFormatted = parseFloat(balanceData.result) / Math.pow(10, decimals);
      }
    } catch (error) {
      console.error(`Failed to fetch balance for ${token.tokenSymbol}:`, error);
    }
  }

  return tokens.filter((t) => t.balanceFormatted > 0);
}

async function fetchTransactions(address: string): Promise<TransactionData[]> {
  const url = `${ETHERSCAN_API_BASE}&module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=50&sort=desc&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(url);
  const data: EtherscanResponse<EtherscanTransaction[]> = await response.json();

  if (data.status !== '1' || !Array.isArray(data.result)) {
    return [];
  }

  return data.result.map((tx) => ({
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: tx.value,
    timeStamp: tx.timeStamp,
    gasPrice: tx.gasPrice,
    gasUsed: tx.gasUsed,
    isError: tx.isError,
  }));
}

async function fetchEthPrice(): Promise<number> {
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd',
      { next: { revalidate: 60 } }
    );
    const data = await response.json();
    return data.ethereum?.usd || 0;
  } catch (error) {
    console.error('Failed to fetch ETH price:', error);
    return 0;
  }
}

export async function getWalletData(): Promise<WalletData> {
  const address = WALLET_PUBLIC_KEY;

  if (!address) {
    return { address: '', balance: '0', balanceUSD: 0 };
  }

  const cacheKey = generateCacheKey(address, 'wallet-data');
  const cached = getCachedData<WalletData>(cacheKey);
  if (cached) return cached;

  try {
    const [ethBalance, ethPrice] = await Promise.all([
      fetchEthBalance(address),
      fetchEthPrice(),
    ]);

    const balanceInEth = parseFloat(ethBalance) / Math.pow(10, 18);
    const balanceUSD = balanceInEth * ethPrice;

    const walletData: WalletData = {
      address,
      balance: balanceInEth.toFixed(6),
      balanceUSD,
    };

    setCachedData(cacheKey, walletData);
    return walletData;
  } catch (error) {
    console.error('Failed to get wallet data:', error);
    return { address, balance: '0', balanceUSD: 0 };
  }
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const address = WALLET_PUBLIC_KEY;

  if (!address) {
    return {
      totalValueUSD: 0,
      portfolioExcludingUSDC: 0,
      usdcBalance: 0,
      usdcPlusPortfolio: 0,
      tokens: [],
    };
  }

  const cacheKey = generateCacheKey(address, 'portfolio-data');
  const cached = getCachedData<PortfolioData>(cacheKey);
  if (cached) return cached;

  try {
    const [walletData, tokens, ethPrice] = await Promise.all([
      getWalletData(),
      fetchTokenBalances(address),
      fetchEthPrice(),
    ]);

    const tokensWithPrices = tokens.map((token) => {
      let priceUSD = 0;

      if (token.tokenSymbol === 'USDC' || token.tokenSymbol === 'USDT') {
        priceUSD = 1;
      } else if (token.tokenSymbol === 'DAI') {
        priceUSD = 1;
      } else if (token.tokenSymbol === 'WETH') {
        priceUSD = ethPrice;
      }

      return {
        ...token,
        priceUSD,
        valueUSD: token.balanceFormatted * priceUSD,
      };
    });

    const usdcToken = tokensWithPrices.find(
      (t) => t.contractAddress.toLowerCase() === USDC_TOKEN_ADDRESS.toLowerCase()
    );
    const usdcBalance = usdcToken?.valueUSD || 0;

    const totalValueUSD = walletData.balanceUSD +
      tokensWithPrices.reduce((sum, t) => sum + t.valueUSD, 0);

    const portfolioExcludingUSDC = totalValueUSD - usdcBalance;
    const usdcPlusPortfolio = usdcBalance + portfolioExcludingUSDC;

    const portfolioData: PortfolioData = {
      totalValueUSD,
      portfolioExcludingUSDC,
      usdcBalance,
      usdcPlusPortfolio,
      tokens: tokensWithPrices,
    };

    setCachedData(cacheKey, portfolioData);
    return portfolioData;
  } catch (error) {
    console.error('Failed to get portfolio data:', error);
    return {
      totalValueUSD: 0,
      portfolioExcludingUSDC: 0,
      usdcBalance: 0,
      usdcPlusPortfolio: 0,
      tokens: [],
    };
  }
}

export async function getProfitLossData(period: TimePeriod): Promise<ProfitLossData> {
  const address = WALLET_PUBLIC_KEY;

  if (!address) {
    return {
      currentValue: 0,
      previousValue: 0,
      absoluteChange: 0,
      percentChange: 0,
      history: [],
    };
  }

  const cacheKey = generateCacheKey(address, 'profit-loss', period);
  const cached = getCachedData<ProfitLossData>(cacheKey);
  if (cached) return cached;

  try {
    const portfolio = await getPortfolioData();
    const currentValue = portfolio.portfolioExcludingUSDC;
    const history = generateHistoricalData(period, currentValue);

    const previousValue = history.length > 0 ? history[0].value : currentValue;
    const absoluteChange = currentValue - previousValue;
    const percentChange = previousValue > 0
      ? ((currentValue - previousValue) / previousValue) * 100
      : 0;

    const profitLossData: ProfitLossData = {
      currentValue,
      previousValue,
      absoluteChange,
      percentChange,
      history,
    };

    setCachedData(cacheKey, profitLossData);
    return profitLossData;
  } catch (error) {
    console.error('Failed to get profit/loss data:', error);
    return {
      currentValue: 0,
      previousValue: 0,
      absoluteChange: 0,
      percentChange: 0,
      history: [],
    };
  }
}

export async function getChartData(period: TimePeriod): Promise<ChartDataPoint[]> {
  const profitLoss = await getProfitLossData(period);

  return profitLoss.history.map((point) => ({
    timestamp: point.timestamp,
    date: point.date,
    formattedDate: formatDateForPeriod(point.timestamp, period),
    value: point.value,
  }));
}

export async function transferFunds(params: TransferParams): Promise<TransferResult> {
  try {
    const wallet = getWallet();
    const amount = ethers.parseEther(params.amount);

    if (params.tokenAddress) {
      const contract = new ethers.Contract(params.tokenAddress, ERC20_ABI, wallet);
      const decimals = await contract.decimals();
      const tokenAmount = ethers.parseUnits(params.amount, decimals);

      const tx = await contract.transfer(params.toAddress, tokenAmount);
      const receipt = await tx.wait();

      invalidateCacheByPrefix(WALLET_PUBLIC_KEY.toLowerCase());

      return { success: true, hash: receipt.hash };
    } else {
      const tx = await wallet.sendTransaction({
        to: params.toAddress,
        value: amount,
      });
      const receipt = await tx.wait();

      invalidateCacheByPrefix(WALLET_PUBLIC_KEY.toLowerCase());

      return { success: true, hash: receipt?.hash || tx.hash };
    }
  } catch (error) {
    console.error('Transfer failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Transfer failed',
    };
  }
}

export async function getDepositAddress(): Promise<string> {
  return WALLET_PUBLIC_KEY;
}

export async function withdrawFunds(
  toAddress: string,
  amount: string,
  tokenAddress?: string
): Promise<TransferResult> {
  return transferFunds({ toAddress, amount, tokenAddress });
}

function generateHistoricalData(period: TimePeriod, currentValue: number): PriceHistoryPoint[] {
  const periodMs = TIME_PERIOD_MS[period];
  const now = Date.now();
  const startTime = now - periodMs;

  const pointCounts: Record<TimePeriod, number> = {
    '1H': 60,
    '6H': 72,
    '1D': 96,
    '1W': 168,
    '1M': 120,
    'All': 365,
  };

  const pointCount = pointCounts[period] || 96;
  const interval = periodMs / pointCount;
  const volatility = 0.02;
  const trend = 0.0001;

  const points: PriceHistoryPoint[] = [];
  let value = currentValue * (1 - Math.random() * volatility * 5);

  for (let i = 0; i < pointCount; i++) {
    const timestamp = startTime + i * interval;
    const randomChange = (Math.random() - 0.48) * volatility * value;
    const trendChange = value * trend;
    value = Math.max(value + randomChange + trendChange, 0);

    const previousValue = points.length > 0 ? points[points.length - 1].value : value;
    const change = value - previousValue;
    const changePercent = previousValue > 0 ? (change / previousValue) * 100 : 0;

    points.push({
      timestamp,
      date: new Date(timestamp).toISOString(),
      value,
      change,
      changePercent,
    });
  }

  if (points.length > 0) {
    points[points.length - 1].value = currentValue;
    points[points.length - 1].timestamp = now;
  }

  return points;
}

function formatDateForPeriod(timestamp: number, period: TimePeriod): string {
  const date = new Date(timestamp);

  switch (period) {
    case '1H':
    case '6H':
    case '1D':
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    case '1W':
      return date.toLocaleDateString('en-US', { weekday: 'short', hour: 'numeric' });
    case '1M':
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    case 'All':
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    default:
      return date.toLocaleDateString('en-US');
  }
}
