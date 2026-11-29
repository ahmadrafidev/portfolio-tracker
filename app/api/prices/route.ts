import { getQuotes } from "@/lib/prices";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbols = searchParams.get("symbols")?.split(",") ?? [];
  const prices = await getQuotes(symbols);
  return Response.json({ prices });
}
