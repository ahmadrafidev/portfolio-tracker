"use client";

import { ASSET_CATALOG, colorForSymbol, findAsset } from "@/lib/assets";
import { holdingFormSchema } from "@/lib/schemas";
import type { Holding } from "@/lib/types";
import { useEffect, useId, useMemo, useState } from "react";
import { BrutalButton } from "@/components/brutal-button";

type HoldingModalProps = {
  open: boolean;
  holding?: Holding;
  usedColors: string[];
  onClose: () => void;
  onSave: (holding: Holding) => void;
  onDelete?: (id: string) => void;
};

export function HoldingModal({
  open,
  holding,
  usedColors,
  onClose,
  onSave,
  onDelete,
}: HoldingModalProps) {
  const formId = useId();
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Holding["kind"]>("crypto");
  const [quantity, setQuantity] = useState("");
  const [avgBuy, setAvgBuy] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSymbol(holding?.symbol ?? "");
    setName(holding?.name ?? "");
    setKind(holding?.kind ?? "crypto");
    setQuantity(holding ? String(holding.quantity) : "");
    setAvgBuy(holding ? String(holding.avgBuy) : "");
    setError(null);
  }, [open, holding]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const suggestions = useMemo(() => {
    const query = symbol.trim().toLowerCase();
    if (!query) return ASSET_CATALOG.slice(0, 8);
    return ASSET_CATALOG.filter(
      (asset) =>
        asset.symbol.toLowerCase().includes(query) ||
        asset.name.toLowerCase().includes(query),
    ).slice(0, 8);
  }, [symbol]);

  if (!open) return null;

  const isCash = kind === "cash";
  const isEdit = Boolean(holding);

  function applyAsset(symbolValue: string) {
    const asset = findAsset(symbolValue);
    setSymbol(symbolValue.toUpperCase());
    if (asset) {
      setName(asset.name);
      setKind(asset.kind);
      if (asset.kind === "cash") {
        setAvgBuy("1");
      }
    }
    setShowSuggestions(false);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = holdingFormSchema.safeParse({
      symbol,
      name: name || symbol,
      kind,
      quantity: Number(quantity),
      avgBuy: isCash ? 1 : Number(avgBuy),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form");
      return;
    }

    const values = parsed.data;
    const asset = findAsset(values.symbol);
    onSave({
      id: holding?.id ?? crypto.randomUUID(),
      symbol: values.symbol.toUpperCase(),
      name: values.name,
      kind: values.kind,
      quantity: values.quantity,
      avgBuy: values.kind === "cash" ? 1 : values.avgBuy,
      color: holding?.color ?? asset?.color ?? colorForSymbol(values.symbol, usedColors),
      geckoId: asset?.geckoId,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Close dialog"
        onClick={onClose}
      />
      <div className="brutal relative z-10 w-full max-w-lg bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl">{isEdit ? "EDIT HOLDING" : "ADD HOLDING"}</h2>
          <button type="button" className="font-bold text-xl leading-none" onClick={onClose}>
            ×
          </button>
        </div>

        <form id={formId} className="mt-5 grid gap-3" onSubmit={handleSubmit}>
          <label className="grid gap-1 text-[11px] font-bold tracking-[0.16em] uppercase">
            Symbol
            <input
              className="brutal-input"
              value={symbol}
              onChange={(event) => {
                const next = event.target.value.toUpperCase();
                setSymbol(next);
                setShowSuggestions(true);
                const asset = findAsset(next);
                if (asset) {
                  setName(asset.name);
                  setKind(asset.kind);
                }
              }}
              onFocus={() => setShowSuggestions(true)}
              autoComplete="off"
              required
            />
          </label>
          {showSuggestions && suggestions.length > 0 ? (
            <ul className="border-[3px] border-black divide-y-[3px] divide-black -mt-1">
              {suggestions.map((asset) => (
                <li key={asset.symbol}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-background"
                    onClick={() => applyAsset(asset.symbol)}
                  >
                    <span className="font-display">{asset.symbol}</span>
                    <span className="text-sm normal-case tracking-normal font-medium text-black/60">
                      {asset.name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <label className="grid gap-1 text-[11px] font-bold tracking-[0.16em] uppercase">
            Name
            <input
              className="brutal-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="grid gap-1 text-[11px] font-bold tracking-[0.16em] uppercase">
            Type
            <select
              className="brutal-input"
              value={kind}
              onChange={(event) => setKind(event.target.value as Holding["kind"])}
            >
              <option value="crypto">Crypto</option>
              <option value="stock">Stock</option>
              <option value="etf">ETF</option>
              <option value="cash">Cash</option>
            </select>
          </label>

          <label className="grid gap-1 text-[11px] font-bold tracking-[0.16em] uppercase">
            {isCash ? "Amount (USD)" : "Quantity"}
            <input
              className="brutal-input"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />
          </label>

          {isCash ? null : (
            <label className="grid gap-1 text-[11px] font-bold tracking-[0.16em] uppercase">
              Average buy
              <input
                className="brutal-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={avgBuy}
                onChange={(event) => setAvgBuy(event.target.value)}
                required
              />
            </label>
          )}

          {error ? <p className="text-sm font-bold text-loss">{error}</p> : null}

          <div className="mt-2 flex flex-wrap justify-end gap-2">
            {isEdit && onDelete && holding ? (
              <BrutalButton
                type="button"
                variant="white"
                className="mr-auto"
                onClick={() => onDelete(holding.id)}
              >
                Delete
              </BrutalButton>
            ) : null}
            <BrutalButton type="button" onClick={onClose}>
              Cancel
            </BrutalButton>
            <BrutalButton type="submit" variant="pink">
              {isEdit ? "Save" : "+ Add"}
            </BrutalButton>
          </div>
        </form>
      </div>
    </div>
  );
}
