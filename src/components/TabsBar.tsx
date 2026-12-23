import { TabList, Tabs } from "react-aria-components";
import { Archive, Search } from "lucide-react";
import type { Product, StorageLocation } from "../types";
import type { Dispatch, SetStateAction } from "react";
import { MainCard } from "./MainCard";
import { TabBar } from "./TabBar";

type TabBarProps = {
  location: string;
  locations: Array<{
    id: StorageLocation;
    label: string;
    icon: typeof Archive;
  }>;
  products: Product[];
  setLocation: Dispatch<SetStateAction<StorageLocation>>;
  query: string;
  setQuery: (query: string) => void;
  filtered: Product[];
  removeProduct: (product: Product) => Promise<void>;
  updateStock: (product: Product, amount: number) => void;
};

export const TabsBar = ({
  location,
  locations,
  products,
  setLocation,
  query,
  setQuery,
  filtered,
  removeProduct,
  updateStock,
}: TabBarProps) => {
  return (
    <div className="mx-auto max-w-[1180px] px-5 py-6 md:px-8">
      <Tabs
        selectedKey={location}
        onSelectionChange={(key) => setLocation(key as StorageLocation)}
      >
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 sm:flex-row sm:items-center sm:justify-between">
          <TabList
            aria-label="Localizações"
            className="flex gap-6 overflow-x-auto"
          >
            {locations.map(({ id, label }) => (
              <TabBar key={id} id={id} label={label} products={products} />
            ))}
          </TabList>
          <label className="mb-3 flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 sm:w-64">
            <Search size={16} className="text-slate-400" />
            <span className="sr-only">Pesquisar produtos</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pesquisar..."
              className="w-full border-0 bg-transparent text-sm outline-none"
            />
          </label>
        </div>

        {locations.map(({ id }) => (
          <MainCard
            key={id}
            id={id}
            filtered={filtered}
            location={location}
            removeProduct={removeProduct}
            updateStock={updateStock}
          />
        ))}
      </Tabs>
    </div>
  );
};
