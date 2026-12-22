import { Button } from "react-aria-components";
import { Archive, BarChart3, CookingPot, ShoppingBasket } from "lucide-react";
import type { FC } from "react";

function NavItem({
  icon: Icon,
  label,
  active = false,
  badge,
}: {
  icon: typeof Archive;
  label: string;
  active?: boolean;
  badge?: number;
}) {
  return (
    <Button
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none ${active ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
    >
      <Icon size={18} strokeWidth={2} />
      <span>{label}</span>
      {typeof badge === "number" && badge > 0 && (
        <span className="ml-auto rounded-full bg-rose-100 px-2 py-0.5 text-[11px] text-rose-700">
          {badge}
        </span>
      )}
    </Button>
  );
}

export const SideBar: FC<{ criticalCount: number }> = ({ criticalCount }) => {
  return (
    <nav className="space-y-1" aria-label="Navegacao principal">
      <NavItem icon={Archive} label="Inventario" active />
      <NavItem
        icon={ShoppingBasket}
        label="Lista de compras"
        badge={criticalCount}
      />
      <NavItem icon={CookingPot} label="Receitas" />
      <NavItem icon={BarChart3} label="Analises" />
    </nav>
  );
};
