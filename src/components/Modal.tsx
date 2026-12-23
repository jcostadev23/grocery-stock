import { Archive, ChevronDown } from "lucide-react";
import {
  Button,
  Dialog,
  Modal,
  ModalOverlay,
  TextField,
  Label,
  Input,
  Select,
  SelectValue,
  Popover,
  ListBox,
  ListBoxItem,
} from "react-aria-components";

type AddModalProps = {
  addOpen: boolean;
  setAddOpen: (open: boolean) => void;
  addProduct: (form: FormData) => Promise<void>;
  location: string;
  locations: Array<{
    id: string;
    label: string;
    icon: typeof Archive;
  }>;
};

export const AddModal = ({
  addOpen,
  setAddOpen,
  addProduct,
  location,
  locations,
}: AddModalProps) => {
  return (
    <ModalOverlay
      isOpen={addOpen}
      onOpenChange={setAddOpen}
      isDismissable
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm"
    >
      <Modal className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <Dialog aria-label="Adicionar produto">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Novo produto
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Adicionar ao inventario
              </h2>
            </div>
            <Button
              onPress={() => setAddOpen(false)}
              aria-label="Fechar"
              className="rounded-lg px-2 py-1 text-slate-400 outline-none hover:bg-slate-100"
            >
              ×
            </Button>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void addProduct(new FormData(event.currentTarget));
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <TextField name="name" isRequired className="sm:col-span-2">
              <Label className="mb-1.5 block text-sm font-semibold">Nome</Label>
              <Input
                placeholder="Ex: Tomate"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </TextField>
            <TextField name="category">
              <Label className="mb-1.5 block text-sm font-semibold">
                Categoria
              </Label>
              <Input
                defaultValue="Outros"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </TextField>
            <Select name="location" defaultSelectedKey={location}>
              <Label className="mb-1.5 block text-sm font-semibold">
                Local
              </Label>
              <Button className="flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                <SelectValue />
                <ChevronDown size={16} />
              </Button>
              <Popover className="w-[--trigger-width] rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                <ListBox>
                  {locations.map(({ id, label }) => (
                    <ListBoxItem
                      key={id}
                      id={id}
                      className="cursor-pointer rounded-lg px-3 py-2 outline-none hover:bg-emerald-50 selected:bg-emerald-100"
                    >
                      {label}
                    </ListBoxItem>
                  ))}
                </ListBox>
              </Popover>
            </Select>
            <Select name="unit" defaultSelectedKey="un">
              <Label className="mb-1.5 block text-sm font-semibold">
                Unidade
              </Label>
              <Button className="flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                <SelectValue />
                <ChevronDown size={16} />
              </Button>
              <Popover className="w-[--trigger-width] rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                <ListBox>
                  {["un", "g", "kg", "ml", "l"].map((unit) => (
                    <ListBoxItem
                      key={unit}
                      id={unit}
                      className="cursor-pointer rounded-lg px-3 py-2 outline-none hover:bg-emerald-50 selected:bg-emerald-100"
                    >
                      {unit}
                    </ListBoxItem>
                  ))}
                </ListBox>
              </Popover>
            </Select>
            <TextField
              name="currentStock"
              isRequired
              defaultValue="0"
              className="sm:col-span-1"
            >
              <Label className="mb-1.5 block text-sm font-semibold">
                Stock atual
              </Label>
              <Input
                type="number"
                min="0"
                step="any"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </TextField>
            <TextField name="minStock" isRequired defaultValue="1">
              <Label className="mb-1.5 block text-sm font-semibold">
                Stock mínimo
              </Label>
              <Input
                type="number"
                min="0"
                step="any"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </TextField>
            <TextField name="targetStock" isRequired defaultValue="5">
              <Label className="mb-1.5 block text-sm font-semibold">
                Stock objetivo
              </Label>
              <Input
                type="number"
                min="1"
                step="any"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </TextField>
            <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
              <Button
                onPress={() => setAddOpen(false)}
                className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-600 outline-none hover:bg-slate-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white outline-none hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Guardar
              </Button>
            </div>
          </form>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};
