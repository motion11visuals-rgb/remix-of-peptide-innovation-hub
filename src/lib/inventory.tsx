import { createContext, useContext, type ReactNode } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { readInventory } from "./inventory.functions";
import { withLiveStock, type StockCounts } from "./inventory-logic";
import type { Product } from "./products";

export const inventoryOptions = queryOptions({
  queryKey: ["usa-inventory"],
  queryFn: () => readInventory(),
  staleTime: 0,
  refetchInterval: 15_000,
  refetchOnMount: "always",
});

const InventoryContext = createContext<StockCounts>(null);

export function InventoryProvider({ initialCounts, children }: { initialCounts: StockCounts; children: ReactNode }) {
  const { data } = useSuspenseQuery({ ...inventoryOptions, initialData: initialCounts });
  return <InventoryContext.Provider value={data}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
  return useContext(InventoryContext);
}

export function useLiveProduct(product: Product) {
  return withLiveStock(product, useInventory());
}