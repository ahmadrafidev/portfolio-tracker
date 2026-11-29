import { ASSET_CATALOG } from "@/lib/assets";
import { cacheLife } from "next/cache";

type PriceMap = Record<string, number>;

function geckoIdsFor(symbols: string[]): { symbol: string; id: string }[] {
  return symbols.flatMap((symbol) => {
    const asset = ASSET_CATALOG.find((item) => item.symbol === symbol && item.geckoId);
    return asset?.geckoId ? [{ symbol, id: asset.geckoId }] : [];
  });
}

async function fetchGeckoPrices(pairs: { symbol: string; id: string }[]): Promise<PriceMap> {
  if (pairs.length === 0) return {};
  const ids = [...new Set(pairs.map((pair) => pair.id))];
  const response = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}&vs_currencies=usd`,
  );
  if (!response.ok) return {};
  const data = (await response.json()) as Record<string, { usd?: number }>;
  const prices: PriceMap = {};
  for (const pair of pairs) {
    const usd = data[pair.id]?.usd;
    if (typeof usd === "number") prices[pair.symbol] = usd;
  }
  return prices;
}

async function fetchYahooPrice(symbol: string): Promise<[string, number] | null> {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
    { headers: { "User-Agent": "Mozilla/5.0" } },
  );
  if (!response.ok) return null;
  const data = (await response.json()) as {
    chart?: { result?: { meta?: { regularMarketPrice?: number } }[] };
  };
  const price = data.chart?.result?.[0]?.meta?.regularMarketPrice;
  if (typeof price !== "number") return null;
  return [symbol, price];
}

async function fetchYahooPrices(symbols: string[]): Promise<PriceMap> {
  if (symbols.length === 0) return {};
  const quotes = await Promise.all(symbols.map((symbol) => fetchYahooPrice(symbol)));
  const prices: PriceMap = {};
  for (const quote of quotes) {
    if (quote) prices[quote[0]] = quote[1];
  }
  return prices;
}

export async function getQuotes(symbols: string[]): Promise<PriceMap> {
  "use cache";
  cacheLife("minutes");

  const unique = [...new Set(symbols.map((symbol) => symbol.toUpperCase()).filter(Boolean))];
  const cash = unique.filter((symbol) => symbol === "CASH");
  const rest = unique.filter((symbol) => symbol !== "CASH");
  const geckoPairs = geckoIdsFor(rest);
  const geckoSymbols = new Set(geckoPairs.map((pair) => pair.symbol));
  const yahooSymbols = rest.filter((symbol) => !geckoSymbols.has(symbol));

  const [gecko, yahoo] = await Promise.all([
    fetchGeckoPrices(geckoPairs),
    fetchYahooPrices(yahooSymbols),
  ]);

  const prices: PriceMap = { ...gecko, ...yahoo };
  for (const symbol of cash) prices[symbol] = 1;
  return prices;
}
