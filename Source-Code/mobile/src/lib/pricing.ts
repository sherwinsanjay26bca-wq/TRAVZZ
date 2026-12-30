export const modifications = [
  { id: "HVAC", name: "HVAC package", price: 95000, weightKg: 180 },
  { id: "Electrical", name: "Electrical fit-out", price: 48000, weightKg: 90 },
  { id: "Insulation", name: "Thermal insulation", price: 72000, weightKg: 160 },
  { id: "Branding wrap", name: "Branding wrap", price: 35000, weightKg: 25 },
];

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}
