import type { ContainerUnit, QuoteRequest } from "../types/container";
import Constants from "expo-constants";

const configuredUrl =
  process.env.EXPO_PUBLIC_API_URL ??
  Constants.expoConfig?.extra?.apiUrl ??
  "http://192.168.0.217:3000";
const BASE_URL = String(configuredUrl).replace(/\/$/, "");

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  return response.json();
}

export const api = {
  getContainers: (params = "") => request<ContainerUnit[]>(`/api/containers${params}`),
  getContainer: (slug: string) => request<ContainerUnit>(`/api/containers/${slug}`),
  submitQuote: (payload: QuoteRequest) => request<{ quoteId: string; totals: Record<string, number>; status: string }>("/api/quotes", {
    method: "POST",
    body: JSON.stringify(payload),
  }),
  getQuotes: () => request<Array<{ id: string; status: string; [key: string]: unknown }>>("/api/quotes"),
  updateQuoteStatus: (id: string, status: string) => request(`/api/quotes/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  }),
};
