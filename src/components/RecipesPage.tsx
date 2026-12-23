import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BookOpen, Pencil, Plus, ShoppingBasket, Trash2, X } from "lucide-react";
import { Button, Dialog, Modal, ModalOverlay } from "react-aria-components";
import { db } from "../db";
import { useInventory } from "../contexts/inventory-context";
import type { Product, Recipe, RecipeIngredient } from "../types";

export function RecipesPage() {
  const {
    products,
    reconcileShoppingItems,
  } = useInventory();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [editorError, setEditorError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const loadRecipes = async () => {
      setRecipes(await db.recipes.orderBy("name").toArray());
      setLoading(false);
    };
    void loadRecipes();
  }, []);

  const recipesWithMissingItems = useMemo(
    () =>
      recipes.map((recipe) => ({
        recipe,
        missing: recipe.ingredients.filter((ingredient) => {
          const product = findProduct(products, ingredient.name);
          return (
            !product ||
            product.unit !== ingredient.unit ||
            product.currentStock < ingredient.quantity
          );
        }),
      })),
    [products, recipes],
  );

  function openEditor(recipe?: Recipe) {
    setEditingRecipe(recipe ?? null);
    setEditorError("");
    setEditorOpen(true);
  }

  async function saveRecipe(form: FormData) {
    const name = String(form.get("name")).trim();
    const ingredientsResult = parseIngredients(
      String(form.get("ingredients") ?? ""),
    );
    if (!name) {
      setEditorError("Indica o nome da receita.");
      return;
    }
    if (ingredientsResult.error) {
      setEditorError(ingredientsResult.error);
      return;
    }
    if (!ingredientsResult.ingredients.length) {
      setEditorError("Adiciona pelo menos um ingrediente.");
      return;
    }

    const recipe: Recipe = {
      id: editingRecipe?.id ?? crypto.randomUUID(),
      name,
      description: String(form.get("description")).trim(),
      ingredients: ingredientsResult.ingredients,
      instructions: String(form.get("instructions")).trim(),
    };
    try {
      await db.recipes.put(recipe);
      setRecipes((current) =>
        [...current.filter((item) => item.id !== recipe.id), recipe].sort((a, b) =>
          a.name.localeCompare(b.name),
        ),
      );
      setEditorOpen(false);
      setEditingRecipe(null);
      setFeedback("");
    } catch (saveError) {
      setEditorError(
        saveError instanceof Error
          ? `Não foi possível guardar: ${saveError.message}`
          : "Não foi possível guardar a receita.",
      );
    }
  }

  async function deleteRecipe(recipe: Recipe) {
    if (!window.confirm(`Apagar a receita "${recipe.name}"?`)) return;
    try {
      await db.recipes.delete(recipe.id);
      setRecipes((current) => current.filter((item) => item.id !== recipe.id));
      setFeedback("");
    } catch (deleteError) {
      setFeedback(
        deleteError instanceof Error
          ? `Não foi possível apagar: ${deleteError.message}`
          : "Não foi possível apagar a receita.",
      );
    }
  }

  async function addMissingIngredients(
    ingredients: RecipeIngredient[],
  ) {
    const reconciledItems: Array<{
      name: string;
      quantity: number;
      unit: string;
      productId?: string;
    }> = [];
    for (const ingredient of ingredients) {
      const product = findProduct(products, ingredient.name);
      const sameUnit = product?.unit === ingredient.unit;
      const available = sameUnit ? product.currentStock : 0;
      const quantityNeeded = Math.max(ingredient.quantity - available, 0);
      if (quantityNeeded > 0) {
        reconciledItems.push({
          name: ingredient.name,
          quantity: quantityNeeded,
          unit: ingredient.unit,
          productId: sameUnit ? product.id : undefined,
        });
      }
    }
    const updatedCount = await reconcileShoppingItems(reconciledItems);
    setFeedback(
      updatedCount
        ? `${updatedCount} ${updatedCount === 1 ? "ingrediente adicionado" : "ingredientes atualizados"} na lista.`
        : "Os ingredientes em falta já estão na lista de compras.",
    );
  }

  return (
    <section className="mx-auto max-w-295 px-5 py-8 md:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <p className="text-sm text-slate-500">
          Guarda as tuas receitas e verifica os ingredientes que já tens.
        </p>
        <Button
          onPress={() => openEditor()}
          className="flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white outline-none hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Plus size={16} /> Nova receita
        </Button>
      </div>

      {feedback && (
        <div
          role="status"
          className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          A carregar receitas...
        </p>
      ) : recipes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <BookOpen className="mx-auto mb-3 text-slate-300" size={28} />
          <h2 className="font-semibold text-slate-700">Ainda sem receitas</h2>
          <p className="mt-1 text-sm text-slate-500">
            Cria a tua primeira receita para guardar ingredientes e preparação.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {recipesWithMissingItems.map(({ recipe, missing }) => (
            <article
              key={recipe.id}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {recipe.name}
                  </h2>
                  {recipe.description && (
                    <p className="mt-1 text-sm text-slate-500">
                      {recipe.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    aria-label={`Editar ${recipe.name}`}
                    onPress={() => openEditor(recipe)}
                    className="flex size-9 items-center justify-center rounded-lg text-slate-400 outline-none hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Pencil size={16} />
                  </Button>
                  <Button
                    aria-label={`Apagar ${recipe.name}`}
                    onPress={() => void deleteRecipe(recipe)}
                    className="flex size-9 items-center justify-center rounded-lg text-slate-400 outline-none hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Ingredientes
                  </h3>
                  <span
                    className={`text-xs font-semibold ${missing.length ? "text-amber-700" : "text-emerald-700"}`}
                  >
                    {missing.length
                      ? `${missing.length} em falta`
                      : "Tens tudo"}
                  </span>
                </div>
                <ul className="space-y-2">
                  {recipe.ingredients.map((ingredient) => {
                    const product = findProduct(products, ingredient.name);
                    const available =
                      product?.unit === ingredient.unit &&
                      product.currentStock >= ingredient.quantity;
                    return (
                      <li
                        key={`${ingredient.name}-${ingredient.unit}`}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="text-slate-700">
                          {ingredient.name}
                          <span className="ml-1 text-slate-400">
                            {ingredient.quantity} {ingredient.unit}
                          </span>
                        </span>
                        <span
                          className={
                            available
                              ? "text-xs font-medium text-emerald-700"
                              : "flex items-center gap-1 text-xs font-medium text-amber-700"
                          }
                        >
                          {available ? (
                            "Disponível"
                          ) : (
                            <>
                              <AlertCircle size={13} /> Em falta
                            </>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {recipe.instructions && (
                <p className="mt-4 whitespace-pre-line border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600">
                  {recipe.instructions}
                </p>
              )}

              {missing.length > 0 && (
                <Button
                  onPress={() => void addMissingIngredients(missing)}
                  className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 text-sm font-semibold text-emerald-800 outline-none hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <ShoppingBasket size={16} />
                  Adicionar ingredientes em falta à lista
                </Button>
              )}
            </article>
          ))}
        </div>
      )}

      {editorOpen && (
        <RecipeEditor
          recipe={editingRecipe}
          error={editorError}
          onCancel={() => setEditorOpen(false)}
          onSave={saveRecipe}
        />
      )}
    </section>
  );
}

function RecipeEditor({
  recipe,
  error,
  onCancel,
  onSave,
}: {
  recipe: Recipe | null;
  error: string;
  onCancel: () => void;
  onSave: (form: FormData) => Promise<void>;
}) {
  return (
    <ModalOverlay
      isOpen
      onOpenChange={(isOpen) => {
        if (!isOpen) onCancel();
      }}
      isDismissable
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4"
    >
      <Modal className="my-auto w-full max-w-xl">
        <Dialog
          aria-labelledby="recipe-editor-title"
          className="rounded-2xl bg-white p-6 shadow-2xl"
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                As minhas receitas
              </p>
              <h2
                id="recipe-editor-title"
                className="mt-1 text-xl font-bold text-slate-900"
              >
                {recipe ? "Editar receita" : "Nova receita"}
              </h2>
            </div>
            <Button
              aria-label="Fechar"
              onPress={onCancel}
              className="flex size-8 items-center justify-center rounded-lg text-slate-400 outline-none hover:bg-slate-100"
            >
              <X size={18} />
            </Button>
          </div>
          <form
            key={recipe?.id ?? "new"}
            onSubmit={(event) => {
              event.preventDefault();
              void onSave(new FormData(event.currentTarget));
            }}
            className="grid gap-4"
          >
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Nome
              <input
                name="name"
                required
                defaultValue={recipe?.name ?? ""}
                placeholder="Ex.: Sopa de legumes"
                className="h-11 rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Descrição
              <input
                name="description"
                defaultValue={recipe?.description ?? ""}
                placeholder="Uma breve descrição"
                className="h-11 rounded-xl border border-slate-200 px-3 font-normal outline-none focus:border-emerald-500"
              />
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Ingredientes
              <textarea
                name="ingredients"
                required
                rows={5}
                defaultValue={recipe ? formatIngredients(recipe.ingredients) : ""}
                placeholder={"Tomate | 2 | un\nCebola | 1 | un"}
                className="rounded-xl border border-slate-200 px-3 py-2 font-normal outline-none focus:border-emerald-500"
              />
              <span className="text-xs font-normal text-slate-400">
                Um por linha, no formato: nome | quantidade | unidade.
              </span>
            </label>
            <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
              Preparação
              <textarea
                name="instructions"
                rows={4}
                defaultValue={recipe?.instructions ?? ""}
                placeholder="Descreve os passos da preparação"
                className="rounded-xl border border-slate-200 px-3 py-2 font-normal outline-none focus:border-emerald-500"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm font-medium text-rose-700">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                onPress={onCancel}
                className="h-10 rounded-xl px-4 text-sm font-semibold text-slate-600 outline-none hover:bg-slate-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="h-10 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white outline-none hover:bg-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                Guardar receita
              </Button>
            </div>
          </form>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

function findProduct(products: Product[], name: string) {
  return products.find(
    (product) =>
      product.name.trim().toLocaleLowerCase() === name.trim().toLocaleLowerCase(),
  );
}

function formatIngredients(ingredients: RecipeIngredient[]) {
  return ingredients
    .map(({ name, quantity, unit }) => `${name} | ${quantity} | ${unit}`)
    .join("\n");
}

function parseIngredients(text: string) {
  const ingredients: RecipeIngredient[] = [];
  for (const [index, line] of text.split("\n").entries()) {
    if (!line.trim()) continue;
    const [name, rawQuantity, ...unitParts] = line.split("|").map((part) => part.trim());
    const quantity = Number(rawQuantity || "1");
    const unit = unitParts.join("|").trim() || "un";
    if (!name || !Number.isFinite(quantity) || quantity <= 0 || !unit) {
      return {
        ingredients,
        error: `Verifica o ingrediente na linha ${index + 1}. Usa: nome | quantidade | unidade.`,
      };
    }
    const existing = ingredients.find(
      (ingredient) =>
        ingredient.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
        ingredient.unit.toLocaleLowerCase() === unit.toLocaleLowerCase(),
    );
    if (existing) {
      existing.quantity += quantity;
    } else {
      ingredients.push({ name, quantity, unit });
    }
  }
  return { ingredients, error: "" };
}
