import { NextRequest, NextResponse } from "next/server";
import { readQuotes, writeQuotes } from "@/lib/storage";

interface StoredQuote {
  id: string;
  status: "new" | "reviewing" | "quoted" | "accepted" | "rejected";
  [key: string]: unknown;
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null) as { status?: StoredQuote["status"] } | null;
  const allowed: StoredQuote["status"][] = ["new", "reviewing", "quoted", "accepted", "rejected"];
  if (!body?.status || !allowed.includes(body.status)) {
    return NextResponse.json({ error: "Invalid quote status" }, { status: 400 });
  }

  const quotes = await readQuotes<StoredQuote[]>();
  const quote = quotes.find((item) => item.id === id);
  if (!quote) return NextResponse.json({ error: "Quote not found" }, { status: 404 });

  const updated = quotes.map((item) => item.id === id ? { ...item, status: body.status! } : item);
  await writeQuotes(updated);
  return NextResponse.json(updated.find((item) => item.id === id));
}
