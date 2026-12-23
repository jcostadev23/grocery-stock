import { Button, TabPanel } from "react-aria-components";
import { AlertTriangle, PackagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { StockProgressBar } from "./StockProgressBar";
import type { Product } from "../types";

type MainCardProps = {
  id: string;
  location: string;
  filtered: Product[];
  removeProduct: (product: Product) => Promise<void>;
  updateStock: (product: Product, amount: number) => void;
};

export const MainCard = ({
  id,
  location,
  filtered,
  removeProduct,
  updateStock,
}: MainCardProps) => {
  const [removingId, setRemovingId] = useState<string | null>(null);
  return (
    <TabPanel key={id} id={id}>
      {id === location && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.03)] transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,.06)]"
            >
              <div className="mb-5 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#f1f5ef] text-emerald-700">
                    <PackagePlus size={20} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900">{product.name}</h2>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {product.category}
                    </p>
                  </div>
                </div>
                <Button
                  aria-label={`Remover ${product.name}`}
                  isDisabled={removingId === product.id}
                  onPress={() => {
                    if (!window.confirm(`Remover "${product.name}" do inventário?`))
                      return;
                    setRemovingId(product.id);
                    void removeProduct(product).finally(() =>
                      setRemovingId((current) =>
                        current === product.id ? null : current,
                      ),
                    );
                  }}
                  className="flex size-8 items-center justify-center rounded-lg text-slate-300 outline-none hover:bg-rose-50 hover:text-rose-500 focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              <StockProgressBar
                label="Stock atual"
                current={product.currentStock}
                target={product.targetStock}
                min={product.minStock}
                unit={product.unit}
              />
              {product.currentStock <= product.minStock && (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-rose-600">
                  <AlertTriangle size={13} /> Stock baixo
                </div>
              )}
              <div className="mt-5 flex items-center justify-end gap-2">
                <Button
                  aria-label={`Consumir uma unidade de ${product.name}`}
                  onPress={() => void updateStock(product, -1)}
                  className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-lg font-semibold text-slate-600 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  −
                </Button>
                <Button
                  aria-label={`Adicionar uma unidade de ${product.name}`}
                  onPress={() => void updateStock(product, 1)}
                  className="flex size-9 items-center justify-center rounded-lg bg-slate-900 text-lg font-semibold text-white outline-none hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  +
                </Button>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 py-16 text-center text-sm text-slate-400">
              Nenhum produto encontrado neste local.
            </div>
          )}
        </div>
      )}
    </TabPanel>
  );
};
