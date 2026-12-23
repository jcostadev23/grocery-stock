import { Button } from "react-aria-components";
import { Archive, BarChart3, CookingPot, ShoppingBasket } from "lucide-react";
import type { FC } from "react";

export type AppPage = "inventory" | "shopping" | "recipes" | "analytics";

function NavItem({
  icon: Icon,
  label,
  active = false,
  badge,
  onPress,
}: {
  icon: typeof Archive;
  label: string;
  active?: boolean;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Button
      onPress={onPress}
      aria-current={active ? "page" : undefined}
      className={`flex w-auto shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold outline-none md:w-full ${active ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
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

export const SideBar: FC<{
  activePage: AppPage;
  shoppingCount: number;
  onNavigate: (page: AppPage) => void;
}> = ({ activePage, shoppingCount, onNavigate }) => {
  return (
    <nav
      className="flex gap-1 overflow-x-auto md:flex-col md:space-y-1"
      aria-label="Navegacao principal"
    >
      <NavItem
        icon={Archive}
        label="Inventario"
        active={activePage === "inventory"}
        onPress={() => onNavigate("inventory")}
      />
      <NavItem
        icon={ShoppingBasket}
        label="Lista de compras"
        active={activePage === "shopping"}
        badge={shoppingCount}
        onPress={() => onNavigate("shopping")}
      />
      <NavItem
        icon={CookingPot}
        label="Receitas"
        active={activePage === "recipes"}
        onPress={() => onNavigate("recipes")}
      />
      <NavItem
        icon={BarChart3}
        label="Analises"
        active={activePage === "analytics"}
        onPress={() => onNavigate("analytics")}
      />
    </nav>
  );
};
