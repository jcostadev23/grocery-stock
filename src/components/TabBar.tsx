import { Tab } from "react-aria-components";
import type { Product } from "../types";

export const TabBar = ({
  id,
  label,
  products,
}: {
  id: string;
  label: string;
  products: Product[];
}) => {
  return (
    <Tab
      key={id}
      id={id}
      className="flex shrink-0 items-center gap-2 border-b-2 border-transparent px-1 pb-3 text-sm font-semibold text-slate-400 outline-none selected:border-emerald-600 selected:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500"
    >
      {label}
      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500 selected:bg-emerald-100 selected:text-emerald-700">
        {products.filter((product) => product.location === id).length}
      </span>
    </Tab>
  );
};
