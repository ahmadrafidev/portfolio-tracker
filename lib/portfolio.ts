import type { Holding, HoldingRow, PortfolioTotals } from "@/lib/types";

function priceFor(holding: Holding, prices: Record<string, number>): number {
  if (holding.kind === "cash") return 1;
  return prices[holding.symbol] ?? holding.avgBuy;
}

export function buildRows(
  holdings: Holding[],
  prices: Record<string, number>,
): HoldingRow[] {
  const withValues = holdings.map((holding) => {
    const price = priceFor(holding, prices);
    const invested =
      holding.kind === "cash" ? holding.quantity : holding.quantity * holding.avgBuy;
    const value = holding.kind === "cash" ? holding.quantity : holding.quantity * price;
    const pnl = value - invested;
    const pnlPct = invested === 0 ? 0 : (pnl / invested) * 100;
    return { ...holding, price, invested, value, pnl, pnlPct, weight: 0 };
  });

  const totalValue = withValues.reduce((sum, row) => sum + row.value, 0);
  return withValues
    .map((row) => ({
      ...row,
      weight: totalValue === 0 ? 0 : (row.value / totalValue) * 100,
    }))
    .sort((a, b) => b.value - a.value);
}

export function buildTotals(rows: HoldingRow[]): PortfolioTotals {
  const invested = rows.reduce((sum, row) => sum + row.invested, 0);
  const cash = rows
    .filter((row) => row.kind === "cash")
    .reduce((sum, row) => sum + row.value, 0);
  const value = rows.reduce((sum, row) => sum + row.value, 0);
  const pnl = value - invested;
  const pnlPct = invested === 0 ? 0 : (pnl / invested) * 100;
  const multiple = invested === 0 ? 0 : value / invested;

  return {
    invested,
    investedExCash: invested - cash,
    cash,
    value,
    pnl,
    pnlPct,
    multiple,
    holdingCount: rows.length,
  };
}

export function mergeHoldings(existing: Holding[], incoming: Holding): Holding[] {
  const match = existing.find(
    (holding) => holding.symbol === incoming.symbol && holding.id !== incoming.id,
  );
  if (!match || incoming.kind === "cash") {
    const without = existing.filter((holding) => holding.id !== incoming.id);
    return [...without, incoming];
  }

  const quantity = match.quantity + incoming.quantity;
  const invested = match.quantity * match.avgBuy + incoming.quantity * incoming.avgBuy;
  const merged: Holding = {
    ...match,
    quantity,
    avgBuy: quantity === 0 ? 0 : invested / quantity,
  };
  return existing
    .filter((holding) => holding.id !== match.id && holding.id !== incoming.id)
    .concat(merged);
}
