import type { AssetKind, Holding } from "@/lib/types";

export type AssetDef = {
  symbol: string;
  name: string;
  kind: AssetKind;
  color: string;
  geckoId?: string;
};

export const ASSET_CATALOG: AssetDef[] = [
  { symbol: "BTC", name: "Bitcoin", kind: "crypto", color: "#FFB020", geckoId: "bitcoin" },
  { symbol: "ETH", name: "Ethereum", kind: "crypto", color: "#8B9AFF", geckoId: "ethereum" },
  { symbol: "SOL", name: "Solana", kind: "crypto", color: "#C9A0FF", geckoId: "solana" },
  { symbol: "BNB", name: "BNB", kind: "crypto", color: "#F0C14A", geckoId: "binancecoin" },
  { symbol: "XRP", name: "XRP", kind: "crypto", color: "#5B8DEF", geckoId: "ripple" },
  { symbol: "DOGE", name: "Dogecoin", kind: "crypto", color: "#C2A15A", geckoId: "dogecoin" },
  { symbol: "ADA", name: "Cardano", kind: "crypto", color: "#4A90D9", geckoId: "cardano" },
  { symbol: "AVAX", name: "Avalanche", kind: "crypto", color: "#E84142", geckoId: "avalanche-2" },
  { symbol: "LINK", name: "Chainlink", kind: "crypto", color: "#2A5ADA", geckoId: "chainlink" },
  { symbol: "NVDA", name: "NVIDIA", kind: "stock", color: "#3EE08A" },
  { symbol: "AAPL", name: "Apple", kind: "stock", color: "#A3A3A3" },
  { symbol: "MSFT", name: "Microsoft", kind: "stock", color: "#5B9CFF" },
  { symbol: "GOOGL", name: "Alphabet", kind: "stock", color: "#7AD07A" },
  { symbol: "AMZN", name: "Amazon", kind: "stock", color: "#FFB84D" },
  { symbol: "TSLA", name: "Tesla", kind: "stock", color: "#FF6B6B" },
  { symbol: "META", name: "Meta", kind: "stock", color: "#4B8BFF" },
  { symbol: "VOO", name: "S&P 500 ETF", kind: "etf", color: "#FFFFFF" },
  { symbol: "SPY", name: "S&P 500 ETF", kind: "etf", color: "#E8E8E8" },
  { symbol: "QQQ", name: "Nasdaq 100", kind: "etf", color: "#B8D4FF" },
  { symbol: "CASH", name: "Cash", kind: "cash", color: "#D8D8D8" },
];

export const COLOR_PALETTE = [
  "#FFB020",
  "#8B9AFF",
  "#3EE08A",
  "#FF6BC4",
  "#5B8CFF",
  "#FF7A5C",
  "#C4F04A",
  "#A0A0A0",
];

export const DEFAULT_HOLDINGS: Holding[] = [
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    kind: "crypto",
    quantity: 0.82,
    avgBuy: 61000,
    color: "#FFB020",
    geckoId: "bitcoin",
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    kind: "crypto",
    quantity: 9.5,
    avgBuy: 2900,
    color: "#8B9AFF",
    geckoId: "ethereum",
  },
  {
    id: "nvda",
    symbol: "NVDA",
    name: "NVIDIA",
    kind: "stock",
    quantity: 160,
    avgBuy: 118,
    color: "#3EE08A",
  },
  {
    id: "voo",
    symbol: "VOO",
    name: "S&P 500 ETF",
    kind: "etf",
    quantity: 40,
    avgBuy: 480,
    color: "#FFFFFF",
  },
  {
    id: "cash",
    symbol: "CASH",
    name: "Cash",
    kind: "cash",
    quantity: 12400,
    avgBuy: 1,
    color: "#D8D8D8",
  },
];

export const SEED_PRICES: Record<string, number> = {
  BTC: 97500,
  ETH: 3420,
  NVDA: 176,
  VOO: 610,
  CASH: 1,
};

export function findAsset(symbol: string): AssetDef | undefined {
  return ASSET_CATALOG.find((asset) => asset.symbol === symbol.toUpperCase());
}

export function colorForSymbol(symbol: string, used: string[]): string {
  const known = findAsset(symbol);
  if (known) return known.color;
  const next = COLOR_PALETTE.find((color) => !used.includes(color));
  return next ?? COLOR_PALETTE[used.length % COLOR_PALETTE.length];
}
