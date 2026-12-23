import type {
  Product,
  ProductUnit,
  StorageLocation,
} from "../types";

const storageLocations: StorageLocation[] = [
  "despensa",
  "frigorifico",
  "congelador",
  "limpeza",
];

const productUnits: ProductUnit[] = ["un", "g", "kg", "ml", "l"];

export function isStorageLocation(value: string): value is StorageLocation {
  return storageLocations.includes(value as StorageLocation);
}

export function isProductUnit(value: string): value is ProductUnit {
  return productUnits.includes(value as ProductUnit);
}

export function isValidStockValue(value: number) {
  return Number.isFinite(value) && value >= 0;
}

export function validateProductForm(form: FormData): {
  product?: Omit<Product, "id">;
  error?: string;
} {
  const name = String(form.get("name") ?? "").trim();
  const category = String(form.get("category") ?? "").trim() || "Outros";
  const location = String(form.get("location") ?? "");
  const unit = String(form.get("unit") ?? "");
  const minStock = Number(form.get("minStock"));
  const targetStock = Number(form.get("targetStock"));
  const currentStock = Number(form.get("currentStock"));

  if (!name) return { error: "Indica o nome do produto." };
  if (!isStorageLocation(location))
    return { error: "Seleciona uma localização válida." };
  if (!isProductUnit(unit)) return { error: "Seleciona uma unidade válida." };
  if (
    !isValidStockValue(minStock) ||
    !isValidStockValue(targetStock) ||
    !isValidStockValue(currentStock)
  ) {
    return { error: "Os valores de stock têm de ser números iguais ou superiores a zero." };
  }
  if (targetStock <= 0) {
    return { error: "O stock objetivo tem de ser superior a zero." };
  }

  return {
    product: {
      name,
      category,
      location,
      unit,
      minStock,
      targetStock,
      currentStock,
    },
  };
}

export function getAutoShoppingQuantity(product: Product) {
  return Math.max(product.targetStock - product.currentStock, 1);
}
