import { NextRequest, NextResponse } from "next/server";
import { evaluateStock } from "@/src/lib/evaluation";
import { buildStockInputFromSymbol } from "@/src/lib/stock-input/build-stock-input";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { symbol?: string } | null;
  const symbol = body?.symbol?.trim();

  if (!symbol) {
    return NextResponse.json({ error: "銘柄コードを入力してください" }, { status: 400 });
  }

  try {
    const { stock, marketSnapshot } = await buildStockInputFromSymbol(symbol);
    return NextResponse.json(evaluateStock(stock, marketSnapshot));
  } catch (error) {
    const message = error instanceof Error ? error.message : "価格データの取得に失敗しました";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
