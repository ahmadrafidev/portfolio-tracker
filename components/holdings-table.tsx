"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import { formatMoney, formatPct, formatPrice, formatQty } from "@/lib/format";
import type { HoldingRow, PortfolioTotals } from "@/lib/types";

const PAGE_SIZE = 5;

type HoldingsTableProps = {
  rows: HoldingRow[];
  totals: PortfolioTotals;
  hidden: boolean;
  onEdit: (id: string) => void;
};

export function HoldingsTable({ rows, totals, hidden, onEdit }: HoldingsTableProps) {
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const visibleRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }, [page, rows]);

  return (
    <section className="brutal overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="bg-black text-white text-[10px] font-bold tracking-[0.18em] uppercase">
              <th className="px-4 py-3 font-bold">Asset</th>
              <th className="px-3 py-3 font-bold text-right">Qty</th>
              <th className="px-3 py-3 font-bold text-right">Avg buy</th>
              <th className="px-3 py-3 font-bold text-right">Price</th>
              <th className="px-3 py-3 font-bold text-right">Invested $</th>
              <th className="px-3 py-3 font-bold text-right">Value $</th>
              <th className="px-3 py-3 font-bold text-right">P&L $</th>
              <th className="px-3 py-3 font-bold text-right">P&L %</th>
              <th className="px-4 py-3 font-bold text-right">Weight</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-10 text-center font-bold tracking-widest uppercase text-black/50"
                >
                  No holdings yet
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr
                  key={row.id}
                  tabIndex={0}
                  className="border-t-[3px] border-black cursor-pointer hover:bg-black/[0.03]"
                  onClick={() => onEdit(row.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onEdit(row.id);
                    }
                  }}
                >
                  <td className="px-4 py-3">
                    <span className="font-display text-lg leading-none">{row.symbol}</span>
                    <span className="ml-2 text-sm text-black/55">{row.name}</span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatQty(row.quantity, hidden, row.kind)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatPrice(row.avgBuy, hidden, row.kind)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatPrice(row.price, hidden, row.kind)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatMoney(row.invested, hidden)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {formatMoney(row.value, hidden)}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">
                    {row.kind === "cash" ? "0" : formatMoney(row.pnl, hidden, { sign: true })}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <PnlBadge value={row.pnlPct} hidden={hidden} isCash={row.kind === "cash"} />
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{row.weight.toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-background border-t-[3px] border-black font-bold">
              <td className="px-4 py-3 font-display tracking-wide">TOTAL</td>
              <td />
              <td />
              <td />
              <td className="px-3 py-3 text-right tabular-nums">
                {formatMoney(totals.invested, hidden, { sign: true }).replace(/^\+/, "")}
              </td>
              <td className="px-3 py-3 text-right tabular-nums">
                {formatMoney(totals.value, hidden, { sign: true }).replace(/^\+/, "")}
              </td>
              <td className="px-3 py-3 text-right tabular-nums">
                {formatMoney(totals.pnl, hidden, { sign: true })}
              </td>
              <td className="px-3 py-3 text-right tabular-nums">
                {formatPct(totals.pnlPct, hidden, { sign: true })}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">100</td>
            </tr>
          </tfoot>
        </table>
      </div>
      {pageCount > 1 ? (
        <div className="flex items-center justify-between gap-3 border-t-[3px] border-black bg-white px-3 py-2">
          <p className="text-[10px] font-bold tracking-[0.16em] uppercase text-black/60">
            {page} / {pageCount}
          </p>
          <div className="flex items-center gap-1">
            <PagerButton disabled={page === 1} onClick={() => setPage((value) => value - 1)}>
              Prev
            </PagerButton>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
              <PagerButton
                key={number}
                active={number === page}
                onClick={() => setPage(number)}
              >
                {number}
              </PagerButton>
            ))}
            <PagerButton
              disabled={page === pageCount}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
            </PagerButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function PagerButton({
  active = false,
  disabled,
  onClick,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-w-8 border-[2.5px] border-black px-2 py-1 text-[10px] font-bold tracking-[0.12em] uppercase disabled:opacity-35 ${
        active ? "bg-black text-white" : "bg-white text-black hover:bg-background"
      }`}
    >
      {children}
    </button>
  );
}

function PnlBadge({
  value,
  hidden,
  isCash,
}: {
  value: number;
  hidden: boolean;
  isCash: boolean;
}) {
  if (isCash || Math.abs(value) < 0.005) {
    return <span className="tabular-nums">{hidden ? "••••" : "0.00%"}</span>;
  }
  const positive = value > 0;
  return (
    <span
      className={`inline-block min-w-[5.5rem] px-2 py-1 text-sm font-bold tabular-nums ${
        positive ? "bg-gain text-black" : "bg-loss text-white"
      }`}
    >
      {formatPct(value, hidden, { sign: true })}
    </span>
  );
}
