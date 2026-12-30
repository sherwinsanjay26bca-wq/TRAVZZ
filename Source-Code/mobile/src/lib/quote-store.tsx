import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { QuoteItem } from "../types/container";

interface QuoteContextValue {
  items: QuoteItem[];
  addItem: (containerId: string, selected?: string[]) => void;
  updateQuantity: (containerId: string, quantity: number) => void;
  updateModifications: (containerId: string, selected: string[]) => void;
  removeItem: (containerId: string) => void;
  clear: () => void;
}

const KEY = "nestbox-mobile-quote-draft";
const QuoteContext = createContext<QuoteContextValue | null>(null);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<QuoteItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((saved) => {
      if (saved) setItems(JSON.parse(saved));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const value = useMemo<QuoteContextValue>(() => ({
    items,
    addItem: (containerId, selected = []) => setItems((current) => {
      const found = current.find((item) => item.containerId === containerId);
      return found
        ? current.map((item) => item.containerId === containerId ? { ...item, quantity: item.quantity + 1, modifications: selected } : item)
        : [...current, { containerId, quantity: 1, modifications: selected }];
    }),
    updateQuantity: (containerId, quantity) => setItems((current) => current.map((item) =>
      item.containerId === containerId ? { ...item, quantity: Math.max(1, quantity) } : item)),
    updateModifications: (containerId, selected) => setItems((current) => current.map((item) =>
      item.containerId === containerId ? { ...item, modifications: selected } : item)),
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
