import { describe, expect, it } from "vitest";
import {
  getAutoShoppingQuantity,
  validateProductForm,
} from "./inventory";
import type { Product } from "../types";

describe("validateProductForm", () => {
  it("rejects blank names", () => {
    const form = new FormData();
    form.set("name", "   ");
    form.set("location", "despensa");
    form.set("unit", "un");
    form.set("minStock", "1");
    form.set("targetStock", "5");
    form.set("currentStock", "2");

    expect(validateProductForm(form).error).toBe(
      "Indica o nome do produto.",
    );
  });

  it("rejects invalid and negative stock values", () => {
    const form = new FormData();
    form.set("name", "Café");
    form.set("location", "despensa");
    form.set("unit", "kg");
    form.set("minStock", "-1");
    form.set("targetStock", "5");
    form.set("currentStock", "2");

    expect(validateProductForm(form).error).toContain(
      "iguais ou superiores a zero",
    );
  });

  it("normalizes valid product data", () => {
    const form = new FormData();
    form.set("name", "  Café  ");
    form.set("category", "");
    form.set("location", "despensa");
    form.set("unit", "kg");
    form.set("minStock", "0.5");
    form.set("targetStock", "2");
    form.set("currentStock", "0.25");

    expect(validateProductForm(form).product).toMatchObject({
      name: "Café",
      category: "Outros",
      location: "despensa",
      unit: "kg",
      minStock: 0.5,
      targetStock: 2,
      currentStock: 0.25,
    });
  });
});

describe("getAutoShoppingQuantity", () => {
  it("uses the target minus current stock", () => {
    const product: Product = {
      id: "1",
      name: "Arroz",
      category: "Mercearia",
      location: "despensa",
      unit: "kg",
      minStock: 1,
      targetStock: 3,
      currentStock: 0.5,
    };

    expect(getAutoShoppingQuantity(product)).toBe(2.5);
  });

  it("never recommends a zero or negative quantity", () => {
    const product: Product = {
      id: "1",
      name: "Arroz",
      category: "Mercearia",
      location: "despensa",
      unit: "kg",
      minStock: 1,
      targetStock: 1,
      currentStock: 2,
    };

    expect(getAutoShoppingQuantity(product)).toBe(1);
  });
});
