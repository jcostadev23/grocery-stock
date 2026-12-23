import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { Product, ShoppingItem, StorageLocation } from "../types";

type InventoryContextValue = {
  products: Product[];
  location: StorageLocation;
  shoppingItems: ShoppingItem[];
  loading: boolean;
  error: string;
  setLocation: Dispatch<SetStateAction<StorageLocation>>;
  addProduct: (form: FormData) => Promise<boolean>;
  removeProduct: (product: Product) => Promise<void>;
  updateStock: (product: Product, delta: number) => Promise<void>;
  addShoppingItem: (
    name: string,
    quantityToBuy: number,
    productId?: string,
    unit?: string,
  ) => Promise<void>;
  updateShoppingItem: (item: ShoppingItem) => Promise<void>;
  removeShoppingItem: (itemId: string) => Promise<void>;
  reconcileShoppingItems: (
    items: Array<{
      name: string;
      quantity: number;
      unit: string;
      productId?: string;
    }>,
  ) => Promise<number>;
};

export const InventoryContext = createContext<InventoryContextValue | null>(
  null,
);

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error("useInventory must be used within an InventoryProvider");
  }
  return context;
}
