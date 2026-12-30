"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { QuoteItem } from "@/types/container";

interface QuoteContextValue {
  items: QuoteItem[];
  addItem: (containerId: string, modifications?: string[]) => void;
  updateQuantity: (containerId: string, quantity: number) => void;
  updateModifications: (containerId: string, modifications: string[]) => void;
  removeItem: (containerId: string) => void;
  clear: () => void;
}

const QuoteContext = createContext<QuoteContextValue | null>(null);
const STORAGE_KEY = "nestbox-quote-draft";

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as QuoteItem[] : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<QuoteContextValue>(() => ({
    items,
    addItem: (containerId, modifications = []) => setItems((current) => {
      const existing = current.find((item) => item.containerId === containerId);
      return existing
        ? current.map((item) => item.containerId === containerId ? {...item, quantity:item.quantity+1, modifications} : item)
        : [...current, {containerId, quantity:1, modifications}];
    }),
    updateQuantity: (containerId, quantity) => setItems((current) => current.map((item) =>
      item.containerId === containerId ? {...item, quantity:Math.max(1, quantity)} : item)),
    updateModifications: (containerId, modifications) => setItems((current) => current.map((item) =>
      item.containerId === containerId ? {...item, modifications} : item)),
    removeItem: (containerId) => setItems((current) => current.filter((item) => item.containerId !== containerId)),
    clear: () => setItems([]),
  }), [items]);

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) throw new Error("useQuote must be used within QuoteProvider");
  return context;
}
