import type { Modification } from "@/types/container";

export const MODIFICATIONS: Modification[] = [
  { id:"HVAC", name:"HVAC package", price:95000, weightKg:180 },
  { id:"Electrical", name:"Electrical fit-out", price:48000, weightKg:90 },
  { id:"Insulation", name:"Thermal insulation", price:72000, weightKg:160 },
  { id:"Branding wrap", name:"Branding wrap", price:35000, weightKg:25 },
];

export function calculateSubtotal(basePrices: number[], quantities: number[]) {
  return basePrices.reduce((total, price, index) => {
    const quantity = Math.max(0, quantities[index] ?? 0);
    return total + Math.max(0, price) * quantity;
  }, 0);
}

export function calculateModificationSubtotal(ids: string[], quantity = 1) {
  const total = MODIFICATIONS.filter((item) => ids.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);
  return total * Math.max(0, quantity);
}

export function calculateGST(subtotal: number) {
  const safeSubtotal = Math.max(0, subtotal);
  return Math.round(safeSubtotal * 0.18);
}

export function estimateTransport(distanceKm: number, depot: "Coimbatore" | "Chennai", quantity = 1) {
  const safeDistance = Math.max(0, distanceKm);
  const safeQuantity = Math.max(0, quantity);
  const depotBase = depot === "Coimbatore" ? 9500 : 12000;
  const distanceCost = safeDistance * (safeQuantity <= 2 ? 18 : 14);
  return Math.round((depotBase + distanceCost) * safeQuantity);
}
