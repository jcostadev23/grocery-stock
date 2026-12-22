import type { Product, StorageLocation } from "../types";
import { Archive, ShoppingBasket, Snowflake, Sparkles } from "lucide-react";

export const locations: Array<{
  id: StorageLocation;
  label: string;
  icon: typeof Archive;
}> = [
  { id: "despensa", label: "Despensa", icon: Archive },
  { id: "frigorifico", label: "Frigorifico", icon: ShoppingBasket },
  { id: "congelador", label: "Congelador", icon: Snowflake },
  { id: "limpeza", label: "Limpeza", icon: Sparkles },
];

export const seedProducts: Product[] = [
  {
    id: "1",
    name: "Arroz agulha",
    category: "Mercearia",
    location: "despensa",
    unit: "kg",
    minStock: 1,
    targetStock: 3,
    currentStock: 2,
  },
  {
    id: "2",
    name: "Massa espaguete",
    category: "Mercearia",
    location: "despensa",
    unit: "un",
    minStock: 2,
    targetStock: 6,
    currentStock: 1,
  },
  {
    id: "3",
    name: "Azeite virgem extra",
    category: "Condimentos",
    location: "despensa",
    unit: "l",
    minStock: 0.5,
    targetStock: 1,
    currentStock: 0.75,
  },
  {
    id: "4",
    name: "Leite meio-gordo",
    category: "Lacticinios",
    location: "frigorifico",
    unit: "l",
    minStock: 2,
    targetStock: 4,
    currentStock: 3,
  },
  {
    id: "5",
    name: "Ovos M",
    category: "Lacticinios",
    location: "frigorifico",
    unit: "un",
    minStock: 6,
    targetStock: 12,
    currentStock: 8,
  },
  {
    id: "6",
    name: "Iogurte natural",
    category: "Lacticinios",
    location: "frigorifico",
    unit: "un",
    minStock: 4,
    targetStock: 8,
    currentStock: 2,
  },
  {
    id: "7",
    name: "Frango em cubos",
    category: "Carne",
    location: "congelador",
    unit: "g",
    minStock: 500,
    targetStock: 1000,
    currentStock: 750,
  },
  {
    id: "8",
    name: "Ervilhas",
    category: "Legumes",
    location: "congelador",
    unit: "kg",
    minStock: 0.5,
    targetStock: 1,
    currentStock: 0.5,
  },
];
