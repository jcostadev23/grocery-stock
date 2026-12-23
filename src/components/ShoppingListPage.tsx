import { useMemo, useState } from "react";
import { Check, Minus, Plus, ShoppingBasket, Trash2 } from "lucide-react";
import { Button } from "react-aria-components";
import { useInventory } from "../contexts/inventory-context";
import type { ShoppingItem } from "../types";

export function ShoppingListPage() {
  const {
    products,
    shoppingItems,
    addShoppingItem,
    updateShoppingItem,
    removeShoppingItem,
  } = useInventory();

  const sortedItems = useMemo(
    () =>
      [...shoppingItems].sort(
        (a, b) =>
          Number(a.checked) - Number(b.checked) ||
          a.name.localeCompare(b.name),
      ),
    [shoppingItems],
  );
  const pendingCount = shoppingItems.filter((item) => !item.checked).length;
  const [formError, setFormError] = useState("");

  function handleAddItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const quantity = Number(form.get("quantity"));
    const unit = String(form.get("unit"));
    if (!name) {
      setFormError("Indica o nome do produto.");
      return;
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setFormError("A quantidade tem de ser superior a zero.");
      return;
    }

    const formElement = event.currentTarget;
    setFormError("");
    void addShoppingItem(name, quantity, undefined, unit).then(() => {
      formElement.reset();
    });
  }

  return (
    <section className="mx-auto max-w-295 px-5 py-8 md:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">
            Organiza o que falta comprar.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-800">
          {pendingCount} por comprar
        </span>
      </div>

      <form
        onSubmit={handleAddItem}
        className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_110px_110px_auto] sm:items-end"
      >
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Produto
          <input
            name="name"
            required
            placeholder="Ex.: Café"
            className="h-10 rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-emerald-500"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Quantidade
          <input
            name="quantity"
            type="number"
            min="0.01"
            step="any"
            defaultValue="1"
            required
            className="h-10 rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-emerald-500"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Unidade
          <select
            name="unit"
            defaultValue="un"
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 font-normal outline-none focus:border-emerald-500"
          >
            {["un", "g", "kg", "ml", "l"].map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </label>
        <Button
          type="submit"
          className="flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white outline-none hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Plus size={16} /> Adicionar
        </Button>
        {formError && (
          <p
            role="alert"
            className="text-sm font-medium text-rose-700 sm:col-span-full"
          >
            {formError}
          </p>
        )}
      </form>

      {sortedItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <ShoppingBasket className="mx-auto mb-3 text-slate-300" size={28} />
          <h2 className="font-semibold text-slate-700">A lista está vazia</h2>
          <p className="mt-1 text-sm text-slate-500">
            Adiciona produtos acima ou baixa o stock no inventário.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {sortedItems.map((item) => (
            <ShoppingListRow
              key={item.id}
              item={item}
              linkedProduct={products.find(
                (product) => product.id === item.productId,
              )}
              onToggle={(checked) =>
                void updateShoppingItem({ ...item, checked })
              }
              onDecrease={() => {
                const nextQuantity = item.quantityToBuy - 1;
                if (nextQuantity <= 0) {
                  void removeShoppingItem(item.id);
                } else {
                  void updateShoppingItem({
                    ...item,
                    quantityToBuy: nextQuantity,
                  });
                }
              }}
              onIncrease={() =>
                void updateShoppingItem({
                  ...item,
                  quantityToBuy: item.quantityToBuy + 1,
                })
              }
              onRemove={() => {
                if (window.confirm(`Remover "${item.name}" da lista?`)) {
                  void removeShoppingItem(item.id);
                }
              }}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function ShoppingListRow({
  item,
  linkedProduct,
  onToggle,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  item: ShoppingItem;
  linkedProduct: { currentStock: number; unit: string } | undefined;
  onToggle: (checked: boolean) => void;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  return (
    <li
      className={`flex flex-wrap items-center gap-3 px-4 py-4 sm:flex-nowrap ${item.checked ? "bg-slate-50" : ""}`}
    >
      <input
        type="checkbox"
        checked={item.checked}
        onChange={(event) => onToggle(event.target.checked)}
        aria-label={`Marcar ${item.name} como ${item.checked ? "por comprar" : "comprado"}`}
        className="size-4 accent-emerald-600"
      />
      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-semibold ${item.checked ? "text-slate-400 line-through" : "text-slate-800"}`}
        >
          {item.name}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {item.autoGenerated
            ? "Adicionado automaticamente por stock baixo"
            : linkedProduct
              ? `No inventário: ${linkedProduct.currentStock} ${linkedProduct.unit}`
              : "Adicionado à lista"}
        </p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Button
          aria-label={`Diminuir quantidade de ${item.name}`}
          onPress={onDecrease}
          className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 outline-none hover:bg-slate-50"
        >
          <Minus size={14} />
        </Button>
        <span className="min-w-16 text-center text-sm font-semibold text-slate-700">
          {item.quantityToBuy} {item.unit ?? "un"}
        </span>
        <Button
          aria-label={`Aumentar quantidade de ${item.name}`}
          onPress={onIncrease}
          className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 outline-none hover:bg-slate-50"
        >
          <Plus size={14} />
        </Button>
        <Button
          aria-label={`Remover ${item.name} da lista`}
          onPress={onRemove}
          className="ml-1 flex size-8 items-center justify-center rounded-lg text-slate-400 outline-none hover:bg-rose-50 hover:text-rose-600"
        >
          {item.checked ? <Check size={16} /> : <Trash2 size={16} />}
        </Button>
      </div>
    </li>
  );
}
