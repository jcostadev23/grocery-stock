import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type PropsWithChildren,
  type SetStateAction,
} from "react";
import { db } from "../db";
import type { Product, ShoppingItem, StorageLocation } from "../types";
import { seedProducts } from "../utils/storage";
import {
  getAutoShoppingQuantity,
  validateProductForm,
} from "../utils/inventory";
import { InventoryContext } from "./inventory-context";

type InventoryState = {
  products: Product[];
  location: StorageLocation;
  shoppingItems: ShoppingItem[];
};

type InventoryAction =
  | { type: "loaded"; products: Product[]; shoppingItems: ShoppingItem[] }
  | { type: "added"; product: Product }
  | { type: "updated"; product: Product }
  | { type: "removed"; productId: string }
  | { type: "shoppingItemAdded"; item: ShoppingItem }
  | { type: "shoppingItemUpdated"; item: ShoppingItem }
  | { type: "shoppingItemRemoved"; itemId: string }
  | { type: "shoppingItemsRemovedForProduct"; productId: string }
  | { type: "locationChanged"; location: StorageLocation };

const initialState: InventoryState = {
  products: [],
  location: "despensa",
  shoppingItems: [],
};

function inventoryReducer(
  state: InventoryState,
  action: InventoryAction,
): InventoryState {
  switch (action.type) {
    case "loaded":
      return {
        ...state,
        products: action.products,
        shoppingItems: action.shoppingItems,
      };
    case "added":
      return {
        ...state,
        products: [...state.products, action.product],
        location: action.product.location,
      };
    case "updated":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.product.id ? action.product : product,
        ),
      };
    case "removed":
      return {
        ...state,
        products: state.products.filter(
          (product) => product.id !== action.productId,
        ),
      };
    case "shoppingItemAdded":
      return { ...state, shoppingItems: [...state.shoppingItems, action.item] };
    case "shoppingItemUpdated":
      return {
        ...state,
        shoppingItems: state.shoppingItems.map((item) =>
          item.id === action.item.id ? action.item : item,
        ),
      };
    case "shoppingItemRemoved":
      return {
        ...state,
        shoppingItems: state.shoppingItems.filter(
          (item) => item.id !== action.itemId,
        ),
      };
    case "shoppingItemsRemovedForProduct":
      return {
        ...state,
        shoppingItems: state.shoppingItems.filter(
          (item) => item.productId !== action.productId,
        ),
      };
    case "locationChanged":
      return { ...state, location: action.location };
  }
}

export function InventoryProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(inventoryReducer, initialState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      try {
        await db.transaction(
          "rw",
          db.products,
          db.shoppingItems,
          async () => {
            const count = await db.products.count();
            if (count === 0) await db.products.bulkAdd(seedProducts);
            const [products, shoppingItems] = await Promise.all([
              db.products.toArray(),
              db.shoppingItems.toArray(),
            ]);
            dispatch({ type: "loaded", products, shoppingItems });
          },
        );
        setError("");
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? `Não foi possível carregar os dados: ${loadError.message}`
            : "Não foi possível carregar os dados.",
        );
      } finally {
        setLoading(false);
      }
    };
    void loadProducts();
  }, []);

  const setLocation = useCallback(
    (location: SetStateAction<StorageLocation>) => {
      dispatch({
        type: "locationChanged",
        location:
          typeof location === "function" ? location(state.location) : location,
      });
    },
    [state.location],
  );

  const addProduct = useCallback(async (form: FormData) => {
    const validation = validateProductForm(form);
    if (!validation.product) {
      setError(validation.error ?? "Os dados do produto são inválidos.");
      return false;
    }

    const product: Product = {
      id: crypto.randomUUID(),
      ...validation.product,
    };
    try {
      await db.transaction(
        "rw",
        db.products,
        db.shoppingItems,
        async () => {
          await db.products.add(product);
          if (product.currentStock <= product.minStock) {
            await db.shoppingItems.add({
              id: crypto.randomUUID(),
              productId: product.id,
              name: product.name,
              quantityToBuy: getAutoShoppingQuantity(product),
              unit: product.unit,
              checked: false,
              autoGenerated: true,
            });
          }
        },
      );
      dispatch({ type: "added", product });
      if (product.currentStock <= product.minStock) {
        const item = await db.shoppingItems
          .where("productId")
          .equals(product.id)
          .first();
        if (item) dispatch({ type: "shoppingItemAdded", item });
      }
      setError("");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? `Não foi possível adicionar o produto: ${mutationError.message}`
          : "Não foi possível adicionar o produto.",
      );
      return false;
    }
    return true;
  }, []);

  const removeProduct = useCallback(async (product: Product) => {
    try {
      await db.transaction(
        "rw",
        db.products,
        db.shoppingItems,
        async () => {
          await db.products.delete(product.id);
          await db.shoppingItems.where("productId").equals(product.id).delete();
        },
      );
      dispatch({ type: "removed", productId: product.id });
      dispatch({ type: "shoppingItemsRemovedForProduct", productId: product.id });
      setError("");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? `Não foi possível remover o produto: ${mutationError.message}`
          : "Não foi possível remover o produto.",
      );
    }
  }, []);

  const updateStock = useCallback(async (product: Product, delta: number) => {
    try {
      await db.transaction(
        "rw",
        db.products,
        db.shoppingItems,
        async () => {
          const latest = await db.products.get(product.id);
          if (!latest) throw new Error("O produto já não existe.");

          const currentStock = Math.max(0, latest.currentStock + delta);
          const updated = { ...latest, currentStock };
          await db.products.put(updated);

          const existing = await db.shoppingItems
            .where("productId")
            .equals(latest.id)
            .first();
          if (currentStock <= latest.minStock) {
            const quantityToBuy = getAutoShoppingQuantity(updated);
            if (existing) {
              const reconciled = {
                ...existing,
                name: latest.name,
                quantityToBuy,
                unit: latest.unit,
                checked: false,
                autoGenerated: true,
              };
              await db.shoppingItems.put(reconciled);
            } else {
              await db.shoppingItems.add({
                id: crypto.randomUUID(),
                productId: latest.id,
                name: latest.name,
                quantityToBuy,
                unit: latest.unit,
                checked: false,
                autoGenerated: true,
              });
            }
          } else if (existing?.autoGenerated) {
            await db.shoppingItems.delete(existing.id);
          }

          dispatch({ type: "updated", product: updated });
          const reconciledItems = await db.shoppingItems.toArray();
          dispatch({
            type: "loaded",
            products: await db.products.toArray(),
            shoppingItems: reconciledItems,
          });
        },
      );
      setError("");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? `Não foi possível atualizar o stock: ${mutationError.message}`
          : "Não foi possível atualizar o stock.",
      );
    }
  }, []);

  const addShoppingItem = useCallback(
    async (
      name: string,
      quantityToBuy: number,
      productId?: string,
      unit?: string,
    ) => {
      try {
        await db.transaction(
          "rw",
          db.shoppingItems,
          async () => {
            const existing = productId
              ? await db.shoppingItems
                  .where("productId")
                  .equals(productId)
                  .first()
              : await db.shoppingItems
                  .filter(
                    (item) =>
                      !item.productId &&
                      item.name.trim().toLocaleLowerCase() ===
                        name.trim().toLocaleLowerCase() &&
                      item.unit === unit,
                  )
                  .first();

            if (existing) {
              const updated = {
                ...existing,
                quantityToBuy: existing.quantityToBuy + quantityToBuy,
                unit: unit ?? existing.unit,
                checked: false,
                autoGenerated: existing.autoGenerated,
              };
              await db.shoppingItems.put(updated);
              dispatch({ type: "shoppingItemUpdated", item: updated });
              return;
            }

            const item: ShoppingItem = {
              id: crypto.randomUUID(),
              productId,
              name,
              quantityToBuy,
              unit,
              checked: false,
              autoGenerated: false,
            };
            await db.shoppingItems.add(item);
            dispatch({ type: "shoppingItemAdded", item });
          },
        );
        setError("");
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? `Não foi possível atualizar a lista: ${mutationError.message}`
            : "Não foi possível atualizar a lista.",
        );
      }
    },
    [],
  );

  const updateShoppingItem = useCallback(async (item: ShoppingItem) => {
    try {
      await db.transaction("rw", db.shoppingItems, async () => {
        await db.shoppingItems.put(item);
        dispatch({ type: "shoppingItemUpdated", item });
      });
      setError("");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? `Não foi possível atualizar a lista: ${mutationError.message}`
          : "Não foi possível atualizar a lista.",
      );
    }
  }, []);

  const removeShoppingItem = useCallback(async (itemId: string) => {
    try {
      await db.transaction("rw", db.shoppingItems, async () => {
        await db.shoppingItems.delete(itemId);
        dispatch({ type: "shoppingItemRemoved", itemId });
      });
      setError("");
    } catch (mutationError) {
      setError(
        mutationError instanceof Error
          ? `Não foi possível remover o item: ${mutationError.message}`
          : "Não foi possível remover o item.",
      );
    }
  }, []);

  const reconcileShoppingItems = useCallback(
    async (
      items: Array<{
        name: string;
        quantity: number;
        unit: string;
        productId?: string;
      }>,
    ) => {
      let updatedCount = 0;
      try {
        await db.transaction("rw", db.shoppingItems, async () => {
          for (const requested of items) {
            if (
              !Number.isFinite(requested.quantity) ||
              requested.quantity <= 0
            ) {
              continue;
            }
            const existing = requested.productId
              ? await db.shoppingItems
                  .where("productId")
                  .equals(requested.productId)
                  .first()
              : await db.shoppingItems
                  .filter(
                    (item) =>
                      !item.productId &&
                      item.name.trim().toLocaleLowerCase() ===
                        requested.name.trim().toLocaleLowerCase() &&
                      item.unit === requested.unit,
                  )
                  .first();
            const quantityToBuy = existing
              ? Math.max(existing.quantityToBuy, requested.quantity)
              : requested.quantity;

            if (existing) {
              if (
                existing.quantityToBuy !== quantityToBuy ||
                existing.checked
              ) {
                const updated = {
                  ...existing,
                  quantityToBuy,
                  unit: requested.unit,
                  checked: false,
                };
                await db.shoppingItems.put(updated);
                dispatch({ type: "shoppingItemUpdated", item: updated });
                updatedCount += 1;
              }
            } else {
              const item: ShoppingItem = {
                id: crypto.randomUUID(),
                productId: requested.productId,
                name: requested.name,
                quantityToBuy,
                unit: requested.unit,
                checked: false,
                autoGenerated: false,
              };
              await db.shoppingItems.add(item);
              dispatch({ type: "shoppingItemAdded", item });
              updatedCount += 1;
            }
          }
        });
        setError("");
      } catch (mutationError) {
        setError(
          mutationError instanceof Error
            ? `Não foi possível atualizar a lista: ${mutationError.message}`
            : "Não foi possível atualizar a lista.",
        );
      }
      return updatedCount;
    },
    [],
  );

  const value = useMemo(
    () => ({
      ...state,
      setLocation,
      addProduct,
      removeProduct,
      updateStock,
      addShoppingItem,
      updateShoppingItem,
      removeShoppingItem,
      reconcileShoppingItems,
      loading,
      error,
    }),
    [
      state,
      setLocation,
      addProduct,
      removeProduct,
      updateStock,
      addShoppingItem,
      updateShoppingItem,
      removeShoppingItem,
      reconcileShoppingItems,
      loading,
      error,
    ],
  );

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
}
