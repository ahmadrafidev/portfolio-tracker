export type AssetKind = "crypto" | "stock" | "etf" | "cash";

export type Holding = {
  id: string;
  symbol: string;
  name: string;
  kind: AssetKind;
  quantity: number;
  avgBuy: number;
  color: string;
  geckoId?: string;
};

export type HoldingRow = Holding & {
  price: number;
  invested: number;
  value: number;
  pnl: number;
  pnlPct: number;
  weight: number;
};

export type PortfolioTotals = {
  invested: number;
  investedExCash: number;
  cash: number;
  value: number;
  pnl: number;
  pnlPct: number;
  multiple: number;
  holdingCount: number;
};
