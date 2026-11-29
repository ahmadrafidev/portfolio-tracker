"use client";

import { useEffect, useState, type ReactNode } from "react";

import { formatUsd } from "@/lib/format";
import type { HoldingRow, PortfolioTotals } from "@/lib/types";

type ChartMode = "map" | "pie";

const CHART_MODE_KEY = "my-tracker:chart:v1";

type WeightMapProps = {
  rows: HoldingRow[];
  totals: PortfolioTotals;
  hidden: boolean;
};

export function WeightMap({ rows, totals, hidden }: WeightMapProps) {
  const tiles = rows.filter((row) => row.value > 0);
  const [mode, setMode] = useState<ChartMode>("map");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CHART_MODE_KEY);
      if (stored === "map" || stored === "pie") setMode(stored);
    } catch {}
  }, []);

  function chooseMode(next: ChartMode) {
    setMode(next);
    localStorage.setItem(CHART_MODE_KEY, next);
  }

  return (
    <section className="brutal bg-white p-4 sm:p-5 text-black flex h-full min-h-0 flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase">
          {mode === "map" ? "Weight map" : "Pie chart"}
        </p>
        <div className="flex" role="tablist" aria-label="Allocation chart">
          <ModeButton active={mode === "map"} onClick={() => chooseMode("map")}>
            Map
          </ModeButton>
          <ModeButton active={mode === "pie"} onClick={() => chooseMode("pie")} last>
            Pie
          </ModeButton>
        </div>
      </div>
      <div className="mt-3 min-h-0 flex-1 overflow-hidden">
        {tiles.length === 0 ? (
          <div className="h-full border-[3px] border-dashed border-black/40 grid place-items-center text-sm font-bold tracking-widest uppercase text-black/50">
            Add a holding
          </div>
        ) : mode === "map" ? (
          <AllocationMap items={tiles} />
        ) : (
          <PieChart items={tiles} />
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4 shrink-0">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase">Invested</p>
          <p className="font-display text-xl sm:text-2xl leading-none mt-1">
            {formatUsd(totals.investedExCash, hidden)}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase">Cash</p>
          <p className="font-display text-xl sm:text-2xl leading-none mt-1">
            {formatUsd(totals.cash, hidden)}
          </p>
        </div>
      </div>
    </section>
  );
}

function ModeButton({
  active,
  last,
  onClick,
  children,
}: {
  active: boolean;
  last?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] uppercase border-[3px] border-black ${
        last ? "" : "border-r-0"
      } ${active ? "bg-black text-white" : "bg-white text-black hover:bg-background"}`}
    >
      {children}
    </button>
  );
}

type Rect = { x: number; y: number; w: number; h: number };

function partition(items: HoldingRow[], rect: Rect): { item: HoldingRow; rect: Rect }[] {
  if (items.length === 0) return [];
  if (items.length === 1) return [{ item: items[0], rect }];

  const total = items.reduce((sum, item) => sum + item.value, 0);
  let running = 0;
  let splitAt = 1;
  for (let index = 0; index < items.length - 1; index += 1) {
    running += items[index].value;
    splitAt = index + 1;
    if (running >= total / 2) break;
  }

  const firstGroup = items.slice(0, splitAt);
  const secondGroup = items.slice(splitAt);
  const share = firstGroup.reduce((sum, item) => sum + item.value, 0) / total;

  if (rect.w >= rect.h) {
    const width = rect.w * share;
    return [
      ...partition(firstGroup, { x: rect.x, y: rect.y, w: width, h: rect.h }),
      ...partition(secondGroup, {
        x: rect.x + width,
        y: rect.y,
        w: rect.w - width,
        h: rect.h,
      }),
    ];
  }

  const height = rect.h * share;
  return [
    ...partition(firstGroup, { x: rect.x, y: rect.y, w: rect.w, h: height }),
    ...partition(secondGroup, {
      x: rect.x,
      y: rect.y + height,
      w: rect.w,
      h: rect.h - height,
    }),
  ];
}

function AllocationMap({ items }: { items: HoldingRow[] }) {
  const major = items.filter((item) => item.weight >= 2);
  const minor = items.filter((item) => item.weight < 2);
  const mapped =
    minor.length === 0
      ? major
      : major.length === 0
        ? items
        : [
            ...major,
            {
              ...minor[0],
              id: "other",
              symbol: "OTHER",
              name: "Other",
              value: minor.reduce((sum, item) => sum + item.value, 0),
              weight: minor.reduce((sum, item) => sum + item.weight, 0),
              color: "#d4d4d4",
            },
          ];
  const total = mapped.reduce((sum, item) => sum + item.value, 0);
  const layoutItems = mapped.map((item) => ({
    ...item,
    value: Math.max(item.value, total * 0.08),
  }));
  const cells = partition(layoutItems, { x: 0, y: 0, w: 100, h: 100 });

  return (
    <div className="relative h-full w-full min-h-0">
      {cells.map(({ item, rect }) => (
        <div
          key={item.id}
          className="absolute box-border p-0.5"
          style={{
            left: `${rect.x}%`,
            top: `${rect.y}%`,
            width: `${rect.w}%`,
            height: `${rect.h}%`,
          }}
        >
          <Tile row={item} compact={rect.w < 18 || rect.h < 22} />
        </div>
      ))}
    </div>
  );
}

function Tile({ row, compact = false }: { row: HoldingRow; compact?: boolean }) {
  return (
    <div
      className={`treemap-tile h-full w-full min-h-0 min-w-0 border-[3px] border-black text-black overflow-hidden ${
        compact
          ? "px-2 flex flex-row items-center justify-between gap-2"
          : "px-1.5 py-1 flex flex-col justify-between"
      }`}
      style={{ backgroundColor: row.color }}
    >
      <p
        className={`font-display leading-none whitespace-nowrap ${compact ? "text-sm" : "tile-symbol"}`}
      >
        {row.symbol}
      </p>
      <p className={`font-bold leading-none ${compact ? "text-xs" : "tile-weight"}`}>
        {row.weight.toFixed(1)}%
      </p>
    </div>
  );
}

function PieChart({ items }: { items: HoldingRow[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const cx = 50;
  const cy = 50;
  const radius = 44;
  let cursor = -90;

  const slices = items.map((item) => {
    const sweep = total === 0 ? 0 : (item.value / total) * 360;
    const start = cursor;
    cursor += sweep;
    return { ...item, start, sweep };
  });

  return (
    <div className="h-full min-h-0 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,9rem)] items-center">
      <svg viewBox="0 0 100 100" className="w-full h-full max-h-full justify-self-center">
        {slices.map((slice) => (
          <path
            key={slice.id}
            d={describeSlice(cx, cy, radius, slice.start, slice.sweep)}
            fill={slice.color}
            stroke="#111"
            strokeWidth="1.6"
            strokeLinejoin="miter"
          />
        ))}
        <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#111" strokeWidth="1.6" />
      </svg>
      <ul className="grid gap-1.5 content-center min-w-0 max-h-full overflow-y-auto pr-1">
        {slices.map((slice) => (
          <li key={slice.id} className="flex items-center gap-2">
            <span
              className="size-3 shrink-0 border-2 border-black"
              style={{ backgroundColor: slice.color }}
            />
            <span className="font-display text-sm leading-none">{slice.symbol}</span>
            <span className="ml-auto text-xs font-bold tabular-nums">{slice.weight.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function describeSlice(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  sweep: number,
): string {
  if (sweep >= 359.999) {
    return [
      `M ${cx} ${cy - radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy + radius}`,
      `A ${radius} ${radius} 0 1 1 ${cx} ${cy - radius}`,
      "Z",
    ].join(" ");
  }

  const start = polar(cx, cy, radius, startAngle);
  const end = polar(cx, cy, radius, startAngle + sweep);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

function polar(cx: number, cy: number, radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians),
  };
}
