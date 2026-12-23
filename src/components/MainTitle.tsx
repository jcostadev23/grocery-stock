import { Apple } from "lucide-react";

export const MainTitle = () => {
  return (
    <div className="mb-8 flex items-center gap-3 px-2">
      <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
        <Apple size={21} strokeWidth={2.4} />
      </div>
      <div>
        <p className="font-bold tracking-tight text-slate-900">CasaStock</p>
        <p className="text-xs text-slate-400">Cozinha organizada</p>
      </div>
    </div>
  );
};
