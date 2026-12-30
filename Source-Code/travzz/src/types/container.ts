export type Category = "shipping" | "modular-home" | "storage" | "food-packaging";
export type Condition = "new" | "used";

export interface DimensionSpec {
  externalLength: number;
  externalWidth: number;
  externalHeight: number;
  internalLength: number;
  internalWidth: number;
  internalHeight: number;
  tareWeight: number;
  payload: number;
}

export interface ContainerUnit {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: Category;
  condition: Condition;
  dimensions: DimensionSpec;
  price: number;
  depot: "Coimbatore" | "Chennai";
  stock: number;
  isInsulated: boolean;
  certifications: string[];
  description: string;
  modifications: string[];
  imageTone: "slate" | "amber" | "steel";
}

export interface Modification {
  id: string;
  name: string;
  price: number;
  weightKg: number;
}

export interface QuoteItem {
  containerId: string;
  quantity: number;
  modifications: string[];
}

export interface QuoteRequest {
  customerName: string;
  company: string;
  phone: string;
  email: string;
  deliveryCity: string;
  deliveryPin: string;
  preferredDeliveryWindow: string;
  notes: string;
  items: QuoteItem[];
  originDepot: "Coimbatore" | "Chennai";
}

export type OrderStatus = "new" | "reviewing" | "quoted" | "accepted" | "rejected";
