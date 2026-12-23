import { Button } from "react-aria-components";
import { Plus } from "lucide-react";

export const Header = ({
  title,
  setAddOpen,
}: {
  title: string;
  setAddOpen?: (open: boolean) => void;
}) => {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-[#f7f8f5]/95 px-5 py-4 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
            CasaStock
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {setAddOpen && (
            <Button
              aria-label="Adicionar produto"
              onPress={() => setAddOpen(true)}
              className="flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm outline-none hover:bg-emerald-700 pressed:bg-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              <Plus size={18} />{" "}
              <span className="hidden sm:inline">Adicionar</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
