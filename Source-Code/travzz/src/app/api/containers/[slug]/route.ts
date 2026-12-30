import { NextRequest, NextResponse } from "next/server";
import { containers } from "@/data/containers";

export function GET(_request: NextRequest, context: { params: Promise<{slug:string}> }) {
  return context.params.then(({slug}) => {
    const container = containers.find((item) => item.slug === slug);
    return container ? NextResponse.json(container) : NextResponse.json({error:"Container not found"}, {status:404});
  });
}
