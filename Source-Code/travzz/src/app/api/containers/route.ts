import { NextRequest, NextResponse } from "next/server";
import { containers, filterContainers } from "@/data/containers";

export function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category");
  const condition = searchParams.get("condition");
  const search = searchParams.get("search") ?? "";
  const filtered = filterContainers(containers, {
    category: category && ["shipping","modular-home","storage","food-packaging"].includes(category) ? category as "shipping"|"modular-home"|"storage"|"food-packaging" : "all",
    condition: condition === "new" || condition === "used" ? condition : "all",
    search,
  });
  return NextResponse.json(filtered);
}
