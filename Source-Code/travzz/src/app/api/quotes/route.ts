import { NextRequest, NextResponse } from "next/server";
import { containers } from "@/data/containers";
import { calculateGST, calculateModificationSubtotal, calculateSubtotal, estimateTransport } from "@/lib/pricing";
import { readQuotes, writeQuotes } from "@/lib/storage";
import type { QuoteRequest } from "@/types/container";

interface StoredQuote extends QuoteRequest {
  id:string;
  status:"new";
  createdAt:string;
  totals:{subtotal:number; modifications:number; gst:number; transport:number; grandTotal:number};
}

export async function GET() {
  return NextResponse.json(await readQuotes<StoredQuote[]>());
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null) as Partial<QuoteRequest>|null;
  if (!body || !body.customerName || !body.company || !body.phone || !body.email || !body.deliveryCity || !body.deliveryPin || !body.items?.length) {
    return NextResponse.json({error:"Invalid quote payload"}, {status:400});
  }

  const validItems = body.items.filter((item) => containers.some((container) => container.id === item.containerId));
  if (!validItems.length) return NextResponse.json({error:"Invalid quote payload"}, {status:400});

  const basePrices = validItems.map((item) => containers.find((container) => container.id === item.containerId)?.price ?? 0);
  const quantities = validItems.map((item) => item.quantity);
  const subtotal = calculateSubtotal(basePrices, quantities);
  const modifications = validItems.reduce((sum,item) => sum + calculateModificationSubtotal(item.modifications,item.quantity),0);
  const gst = calculateGST(subtotal + modifications);
  const depot = body.originDepot ?? "Coimbatore";
  const transport = estimateTransport(body.deliveryCity.toLowerCase().includes("chennai") ? 620 : 280, depot, quantities.reduce((sum,quantity)=>sum+quantity,0));
  const totals = {subtotal,modifications,gst,transport,grandTotal:subtotal+modifications+gst+transport};

  const quote: StoredQuote = {
    ...body as QuoteRequest,
    items:validItems,
    originDepot:depot,
    id:`NB-${Date.now().toString(36).toUpperCase()}`,
    status:"new",
    createdAt:new Date().toISOString(),
    totals,
  };
  const stored = await readQuotes<StoredQuote[]>();
  await writeQuotes([quote, ...stored]);
  return NextResponse.json({quoteId:quote.id,totals,status:quote.status},{status:201});
}
