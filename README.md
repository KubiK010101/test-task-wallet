# Crypto Wallet Dashboard

A Next.js crypto wallet interface with real-time balance tracking, profit/loss charts, and USDC deposit/withdraw functionality.

## Features

- Real-time wallet balance display
- Interactive profit/loss chart with multiple time periods
- USDC deposit & withdraw functionality
- Mock data mode for demo/testing
- Animated UI with Framer Motion

## Tech Stack

- Next.js 16, TypeScript, React 19
- Framer Motion (animations)
- Recharts (interactive charts)
- NumberFlow (animated numbers)
- Ethers.js (blockchain interactions)
- Etherscan API v2

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local` from example:
```bash
cp .env.example .env.local
```

3. Fill in your credentials:
```env
ETHERSCAN_API_KEY=your_key
WALLET_PUBLIC_KEY=0x...
WALLET_PRIVATE_KEY=your_private_key
RPC_URL=https://eth.llamarpc.com
```

4. Run development server:
```bash
npm run dev
```

## Usage

- Toggle between **Real** and **Mock** data using the switch in the top-right corner
- Click time period buttons (1H, 6H, 1D, 1W, 1M, All) to view different chart ranges
- Hover over the chart to see exact values at each point
- Use Deposit/Withdraw buttons for USDC transactions
