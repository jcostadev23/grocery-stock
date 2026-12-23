import { lazy, Suspense, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { SideBar, type AppPage } from "./components/SideBar";
import { locations } from "./utils/storage";
import { TabsBar } from "./components/TabsBar";
import { Header } from "./components/Header";
import { AddModal } from "./components/Modal";
import { MainTitle } from "./components/MainTitle";
import { InventoryProvider } from "./contexts/InventoryProvider";
import { useInventory } from "./contexts/inventory-context";

const ShoppingListPage = lazy(() =>
  import("./components/ShoppingListPage").then((module) => ({
    default: module.ShoppingListPage,
  })),
);
const RecipesPage = lazy(() =>
  import("./components/RecipesPage").then((module) => ({
    default: module.RecipesPage,
  })),
);
const AnalyticsPage = lazy(() =>
  import("./components/AnalyticsPage").then((module) => ({
    default: module.AnalyticsPage,
  })),
);

export default function App() {
  return (
    <InventoryProvider>
      <AppContent />
    </InventoryProvider>
  );
}

function AppContent() {
  const {
    products,
    location,
    setLocation,
    shoppingItems,
    addProduct,
    removeProduct,
    updateStock,
    loading,
    error,
  } = useInventory();
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [activePage, setActivePage] = useState<AppPage>("inventory");

  const filtered = useMemo(
    () =>
      products.filter((product) => {
        const matchesLocation = product.location === location;
        const matchesQuery = product.name
          .toLowerCase()
          .includes(query.toLowerCase());
        return matchesLocation && matchesQuery;
      }),
    [location, products, query],
  );

  const shoppingCount = shoppingItems.filter((item) => !item.checked).length;
  const pageTitles: Record<AppPage, string> = {
    inventory: "O meu inventário",
    shopping: "Lista de compras",
    recipes: "Receitas",
    analytics: "Análises",
  };

  function navigateTo(page: AppPage) {
    setActivePage(page);
    if (page !== "inventory") setAddOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#f7f8f5] text-slate-800">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-slate-200/80 bg-white px-5 py-6 md:flex md:flex-col">
        <MainTitle />
        <SideBar
          activePage={activePage}
          shoppingCount={shoppingCount}
          onNavigate={navigateTo}
        />
        <div className="mt-auto rounded-2xl bg-[#eff6f0] p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <Sparkles size={15} /> Dica da semana
          </div>
          <p className="text-xs leading-5 text-emerald-900/70">
            Revê os alimentos próximos da validade e evita desperdício.
          </p>
        </div>
      </aside>

      <main className="md:ml-60">
        <Header
          title={pageTitles[activePage]}
          setAddOpen={activePage === "inventory" ? setAddOpen : undefined}
        />
        <div className="border-b border-slate-200/70 bg-white px-3 py-2 md:hidden">
          <SideBar
            activePage={activePage}
            shoppingCount={shoppingCount}
            onNavigate={navigateTo}
          />
        </div>
        {loading && (
          <p className="mx-auto max-w-[1180px] px-5 py-4 text-sm text-slate-500 md:px-8">
            A carregar inventário...
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="mx-auto max-w-[1180px] px-5 py-3 text-sm font-medium text-rose-700 md:px-8"
          >
            {error}
          </p>
        )}
        {activePage === "inventory" && (
          <TabsBar
            location={location}
            locations={locations}
            products={products}
            setLocation={setLocation}
            query={query}
            setQuery={setQuery}
            filtered={filtered}
            removeProduct={removeProduct}
            updateStock={updateStock}
          />
        )}
        <Suspense
          fallback={
            <p className="mx-auto max-w-295 px-5 py-8 text-sm text-slate-500 md:px-8">
              A carregar...
            </p>
          }
        >
          {activePage === "shopping" && <ShoppingListPage />}
          {activePage === "recipes" && <RecipesPage />}
          {activePage === "analytics" && <AnalyticsPage />}
        </Suspense>
      </main>
      <AddModal
        location={location}
        locations={locations}
        addOpen={addOpen}
        setAddOpen={setAddOpen}
        addProduct={async (form) => {
          const added = await addProduct(form);
          if (added) setAddOpen(false);
        }}
      />
    </div>
  );
}
