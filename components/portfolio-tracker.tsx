"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import Link from "next/link";

import { BrutalButton } from "@/components/brutal-button";
import { HeroCard } from "@/components/hero-card";
import { HoldingModal } from "@/components/holding-modal";
import { HoldingsTable } from "@/components/holdings-table";
import { WeightMap } from "@/components/weight-map";

import { DEFAULT_HOLDINGS, SEED_PRICES } from "@/lib/assets";
import { buildRows, buildTotals, mergeHoldings } from "@/lib/portfolio";
import type { Holding } from "@/lib/types";
import { playPrivacyToggle } from "@/lib/ui-sound";

const STORAGE_KEY = "my-tracker:holdings:v1";

export function PortfolioTracker() {
  const [holdings, setHoldings] = useState<Holding[]>(DEFAULT_HOLDINGS);
  const [prices, setPrices] = useState<Record<string, number>>(SEED_PRICES);
  const [hidden, setHidden] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Holding[];
        if (Array.isArray(parsed) && parsed.length > 0) setHoldings(parsed);
      }
    } catch {
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(holdings));
  }, [holdings, hydrated]);

  const refreshPrices = useCallback(async (symbols: string[]) => {
    if (symbols.length === 0) return;
    try {
      const response = await fetch(`/api/prices?symbols=${encodeURIComponent(symbols.join(","))}`);
      if (!response.ok) return;
      const data = (await response.json()) as { prices?: Record<string, number> };
      if (!data.prices) return;
      setPrices((current) => ({ ...current, ...data.prices }));
    } catch {}
  }, []);

  useEffect(() => {
    const symbols = holdings.map((holding) => holding.symbol);
    void refreshPrices(symbols);
    const timer = window.setInterval(() => {
      void refreshPrices(symbols);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [holdings, refreshPrices]);

  const rows = useMemo(() => buildRows(holdings, prices), [holdings, prices]);
  const totals = useMemo(() => buildTotals(rows), [rows]);
  const editing = holdings.find((holding) => holding.id === editingId);

  function openAdd() {
    setEditingId(null);
    setModalOpen(true);
  }

  function openEdit(id: string) {
    setEditingId(id);
    setModalOpen(true);
  }

  function handleSave(next: Holding) {
    setHoldings((current) => mergeHoldings(current, next));
    setModalOpen(false);
    setEditingId(null);
  }

  function handleDelete(id: string) {
    setHoldings((current) => current.filter((holding) => holding.id !== id));
    setModalOpen(false);
    setEditingId(null);
  }

  function toggleHidden() {
    setHidden((value) => {
      const next = !value;
      void playPrivacyToggle(next);
      return next;
    });
  }

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden bg-background text-foreground">
      <div className="mx-auto flex h-full w-full max-w-[1180px] min-h-0 flex-col gap-5 px-4 py-5 sm:px-6 sm:py-6">
        <header className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="font-display text-3xl md:text-4xl tracking-tight">PORTFOLIO TRACKER</h1>
          <div className="flex flex-wrap gap-2">
            <BrutalButton type="button" onClick={toggleHidden}>
              {hidden ? "Show values" : "Hide values"}
            </BrutalButton>
            <BrutalButton type="button" variant="pink" onClick={openAdd}>
              + Add holding
            </BrutalButton>
          </div>
        </header>

        <div className="grid shrink-0 gap-4 lg:h-[22rem] lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch">
          <HeroCard totals={totals} hidden={hidden} />
          <WeightMap rows={rows} totals={totals} hidden={hidden} />
        </div>

        <div className="min-h-0 shrink-0">
          <HoldingsTable rows={rows} totals={totals} hidden={hidden} onEdit={openEdit} />
        </div>

        <footer className="mt-auto flex shrink-0 justify-center hover:underline">
          <Link
            href="https://x.com/rafiiwirana"
            target="_blank"
            rel="noreferrer"
            className="text-[11px] font-bold tracking-[0.18em] uppercase text-black/70 hover:text-black"
          >
            Built by Rafi Wirana.
          </Link>
        </footer>
      </div>

      <HoldingModal
        open={modalOpen}
        holding={editing}
        usedColors={holdings.map((holding) => holding.color)}
        onClose={() => {
          setModalOpen(false);
          setEditingId(null);
        }}
        onSave={handleSave}
        onDelete={editing ? handleDelete : undefined}
      />
    </div>
  );
}
