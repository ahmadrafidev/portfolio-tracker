import { formatMultiple, formatPct, formatUsd } from "@/lib/format";
import type { PortfolioTotals } from "@/lib/types";

type HeroCardProps = {
  totals: PortfolioTotals;
  hidden: boolean;
};

export function HeroCard({ totals, hidden }: HeroCardProps) {
  const holdingLabel = totals.holdingCount === 1 ? "HOLDING" : "HOLDINGS";

  return (
    <section className="brutal bg-hot-pink p-5 sm:p-7 text-black h-full min-h-0 flex flex-col overflow-hidden">
      <p className="text-[11px] font-bold tracking-[0.22em] uppercase">
        Current value
      </p>
      <p className="mt-3 font-display text-[clamp(3rem,8vw,5.75rem)] leading-[0.9] tracking-tight">
        {formatUsd(totals.value, hidden)}
      </p>
      <p className="mt-3 text-[11px] font-bold tracking-[0.18em] uppercase">
        {totals.holdingCount} {holdingLabel} · USD
      </p>

      <div className="mt-auto grid grid-cols-3 gap-2 sm:gap-3 pt-6">
        <Stat label="P&L" value={formatUsd(totals.pnl, hidden, { sign: true })} />
        <Stat label="Return" value={formatPct(totals.pnlPct, hidden, { sign: true })} />
        <Stat label="Multiple" value={formatMultiple(totals.multiple, hidden)} />
      </div>

      <div className="mt-3 flex items-center justify-between bg-black px-4 py-3 text-white">
        <span className="text-[11px] font-bold tracking-[0.2em] uppercase">Cost basis</span>
        <span className="font-display text-2xl sm:text-3xl leading-none">
          {formatUsd(totals.invested, hidden)}
        </span>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-[3px] border-black bg-white px-2 py-3 sm:px-4">
      <p className="text-[10px] font-bold tracking-[0.18em] uppercase">{label}</p>
      <p className="mt-1 font-display text-lg sm:text-2xl leading-none">{value}</p>
    </div>
  );
}
