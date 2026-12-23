import { AlertTriangle, Archive, CheckCircle2, Package } from "lucide-react";
import { useInventory } from "../contexts/inventory-context";
import { locations } from "../utils/storage";

export function AnalyticsPage() {
  const { products, shoppingItems } = useInventory();
  const lowStock = products.filter(
    (product) => product.currentStock <= product.minStock,
  );
  const outOfStock = products.filter((product) => product.currentStock === 0);
  const atTarget = products.filter(
    (product) => product.currentStock >= product.targetStock,
  );
  const pendingShoppingItems = shoppingItems.filter((item) => !item.checked);
  const categories = products.reduce<Record<string, number>>((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1;
    return counts;
  }, {});
  const maxCategoryCount = Math.max(1, ...Object.values(categories));

  return (
    <section className="mx-auto max-w-295 px-5 py-8 md:px-8">
      <p className="mb-6 text-sm text-slate-500">
        Resumo atualizado a partir do teu inventário e lista de compras.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Package}
          label="Produtos no inventário"
          value={products.length}
          detail="Produtos registados"
          tone="emerald"
        />
        <MetricCard
          icon={AlertTriangle}
          label="Stock baixo"
          value={lowStock.length}
          detail="No mínimo ou abaixo"
          tone="amber"
        />
        <MetricCard
          icon={CheckCircle2}
          label="No stock objetivo"
          value={atTarget.length}
          detail="Stock igual ou acima do objetivo"
          tone="blue"
        />
        <MetricCard
          icon={Archive}
          label="Por comprar"
          value={pendingShoppingItems.length}
          detail="Itens por concluir na lista"
          tone="rose"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Inventário por local</h2>
          <div className="mt-4 space-y-4">
            {locations.map(({ id, label }) => {
              const count = products.filter(
                (product) => product.location === id,
              ).length;
              const percent = products.length
                ? (count / products.length) * 100
                : 0;
              return (
                <div key={id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="text-slate-600">{label}</span>
                    <span className="font-semibold text-slate-800">
                      {count} {count === 1 ? "produto" : "produtos"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">Produtos por categoria</h2>
          {Object.keys(categories).length === 0 ? (
            <p className="py-8 text-sm text-slate-500">
              Ainda não há produtos para analisar.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {Object.entries(categories)
                .sort(([, a], [, b]) => b - a)
                .map(([category, count]) => (
                  <div key={category}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-slate-600">{category}</span>
                      <span className="font-semibold text-slate-800">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-500"
                        style={{
                          width: `${(count / maxCategoryCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Atenção ao stock</h2>
            <p className="mt-1 text-sm text-slate-500">
              Produtos que precisam de reposição.
            </p>
          </div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            {lowStock.length} em baixo
          </span>
        </div>
        {lowStock.length === 0 ? (
          <div className="rounded-xl bg-emerald-50 px-4 py-5 text-sm font-medium text-emerald-800">
            Tudo bem: não há produtos abaixo do stock mínimo.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {lowStock.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <span className="font-semibold text-slate-800">
                  {product.name}
                  {outOfStock.includes(product) && (
                    <span className="ml-2 rounded bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                      Sem stock
                    </span>
                  )}
                </span>
                <span className="text-sm text-slate-500">
                  {product.currentStock} {product.unit} / mínimo{" "}
                  {product.minStock} {product.unit}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof Package;
  label: string;
  value: number;
  detail: string;
  tone: "emerald" | "amber" | "blue" | "rose";
}) {
  const toneStyles = {
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-sky-50 text-sky-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        <span className={`rounded-xl p-2.5 ${toneStyles[tone]}`}>
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </article>
  );
}
