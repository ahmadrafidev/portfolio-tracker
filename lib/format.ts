const HIDDEN = "••••";

export function formatMoney(
  value: number,
  hidden: boolean,
  options?: { sign?: boolean; digits?: number },
): string {
  if (hidden) return HIDDEN;
  const digits = options?.digits ?? 0;
  const abs = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));
  if (!options?.sign) return abs;
  if (value > 0) return `+${abs}`;
  if (value < 0) return `-${abs}`;
  return abs;
}

export function formatUsd(
  value: number,
  hidden: boolean,
  options?: { sign?: boolean },
): string {
  if (hidden) return `$${HIDDEN}`;
  const body = formatMoney(value, false, { sign: false, digits: 0 });
  if (options?.sign) {
    if (value > 0) return `+$${body}`;
    if (value < 0) return `-$${body}`;
  }
  return `$${body}`;
}

export function formatQty(value: number, hidden: boolean, kind: string): string {
  if (kind === "cash") return "—";
  if (hidden) return HIDDEN;
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value >= 10 ? 1 : 8,
  }).format(value);
}

export function formatPrice(value: number, hidden: boolean, kind: string): string {
  if (kind === "cash") return "—";
  return formatMoney(value, hidden, { digits: 2 });
}

export function formatPct(value: number, hidden: boolean, options?: { sign?: boolean }): string {
  if (hidden) return HIDDEN;
  const body = Math.abs(value).toFixed(2);
  if (!options?.sign) return `${body}%`;
  if (value > 0) return `+${body}%`;
  if (value < 0) return `-${body}%`;
  return `${body}%`;
}

export function formatMultiple(value: number, hidden: boolean): string {
  if (hidden) return HIDDEN;
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}x`;
}
