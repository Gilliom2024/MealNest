"use client";

import { useEffect, useState } from "react";
import { BookOpen, Cloud, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { authenticatedClient, isDatabaseId } from "@/lib/supabase/data";
import { starterRecipes, type StarterRecipe } from "@/lib/starterRecipes";

type Recipe = StarterRecipe;
const blank: Recipe = { id: "", title: "", ingredients: "", instructions: "", servings: "4", prep: "15", cook: "25", tags: "family" };
const initial: Recipe[] = [starterRecipes[0]];

function fromRow(row: Record<string, unknown>): Recipe {
  return { id: String(row.id), title: String(row.title), ingredients: String(row.ingredients || ""), instructions: String(row.instructions || ""), servings: String(row.servings || "4"), prep: String(row.prep_time_minutes || "0"), cook: String(row.cook_time_minutes || "0"), tags: Array.isArray(row.tags) ? row.tags.join(", ") : "" };
}
function toRow(recipe: Recipe, userId: string) {
  return { user_id: userId, title: recipe.title.trim(), ingredients: recipe.ingredients, instructions: recipe.instructions, servings: Number(recipe.servings) || null, prep_time_minutes: Number(recipe.prep) || 0, cook_time_minutes: Number(recipe.cook) || 0, tags: recipe.tags.split(",").map(tag => tag.trim()).filter(Boolean) };
}

export function RecipeManager() {
  const [recipes, setRecipes] = useState<Recipe[]>(initial);
  const [draft, setDraft] = useState<Recipe>(blank);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [cloud, setCloud] = useState(false);

  useEffect(() => {
    async function load() {
      const cached = localStorage.getItem("mealnest-recipes");
      const localRecipes = cached ? JSON.parse(cached) as Recipe[] : initial;
      setRecipes(localRecipes);
      const account = await authenticatedClient();
      if (!account) return;
      setCloud(true);
      const { data, error } = await account.supabase.from("recipes").select("*").order("title");
      if (error) { setNotice("Could not load cloud recipes. Local copy is still available."); return; }
      if (data?.length) setRecipes(data.map(row => fromRow(row)));
      else if (localRecipes.length) {
        const rows = localRecipes.map(recipe => toRow(recipe, account.user.id));
        const { data: imported } = await account.supabase.from("recipes").insert(rows).select();
        if (imported) setRecipes(imported.map(row => fromRow(row)));
      }
    }
    load();
  }, []);

  useEffect(() => {
    localStorage.setItem("mealnest-recipes", JSON.stringify(recipes));
    window.dispatchEvent(new Event("mealnest-recipes-updated"));
  }, [recipes]);

  async function save() {
    if (!draft.title.trim()) { setNotice("Add a recipe name first."); return; }
    const account = await authenticatedClient();
    if (account) {
      if (isDatabaseId(draft.id)) {
        const { data, error } = await account.supabase.from("recipes").update(toRow(draft, account.user.id)).eq("id", draft.id).eq("user_id", account.user.id).select().single();
        if (error) { setNotice(error.message); return; }
        setRecipes(recipes.map(recipe => recipe.id === draft.id ? fromRow(data) : recipe));
      } else {
        const { data, error } = await account.supabase.from("recipes").insert(toRow(draft, account.user.id)).select().single();
        if (error) { setNotice(error.message); return; }
        setRecipes([...recipes.filter(recipe => recipe.id !== draft.id), fromRow(data)]);
      }
    } else {
      const local = { ...draft, id: draft.id || crypto.randomUUID() };
      setRecipes(draft.id ? recipes.map(recipe => recipe.id === draft.id ? local : recipe) : [...recipes, local]);
    }
    setDraft(blank);
    setNotice("Recipe saved.");
  }

  async function addStarterCollection() {
    const existing = new Set(recipes.map(recipe => recipe.title.toLowerCase()));
    const missing = starterRecipes.filter(recipe => !existing.has(recipe.title.toLowerCase()));
    if (!missing.length) { setNotice("Your starter collection is already added."); return; }
    const account = await authenticatedClient();
    if (account) {
      const { data, error } = await account.supabase.from("recipes").insert(missing.map(recipe => toRow(recipe, account.user.id))).select();
      if (error) { setNotice(error.message); return; }
      setRecipes([...recipes, ...(data || []).map(row => fromRow(row))]);
    } else setRecipes([...recipes, ...missing]);
    setNotice("Added " + missing.length + " starter recipes.");
  }

  async function remove(recipe: Recipe) {
    const account = await authenticatedClient();
    if (account && isDatabaseId(recipe.id)) {
      const { error } = await account.supabase.from("recipes").delete().eq("id", recipe.id).eq("user_id", account.user.id);
      if (error) { setNotice(error.message); return; }
    }
    setRecipes(recipes.filter(item => item.id !== recipe.id));
  }

  const shown = recipes.filter(recipe => (recipe.title + " " + recipe.tags).toLowerCase().includes(query.toLowerCase()));

  return <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
    <section className="h-fit rounded-lg border border-oat bg-surface p-5 shadow-soft lg:sticky lg:top-24">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">{draft.id ? "Edit recipe" : "Add recipe"}</h2>{draft.id ? <button onClick={() => setDraft(blank)} aria-label="Cancel edit"><X/></button> : null}</div>
      <div className="grid gap-3">{[["title", "Recipe name"], ["ingredients", "Ingredients (one per line)"], ["instructions", "Instructions"], ["servings", "Servings"], ["prep", "Prep minutes"], ["cook", "Cook minutes"], ["tags", "Tags"]].map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}{key === "ingredients" || key === "instructions" ? <textarea value={draft[key as keyof Recipe]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} className="mt-2 min-h-24 w-full rounded-lg border border-oat bg-cream px-4 py-3"/> : <input value={draft[key as keyof Recipe]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} className="mt-2 w-full rounded-lg border border-oat bg-cream px-4 py-3"/>}</label>)}
        <Button onClick={save} className="gap-2"><Plus size={18}/>{draft.id ? "Update recipe" : "Save recipe"}</Button>
      </div>
    </section>
    <section>
      <div className="mb-4 rounded-lg bg-basil p-5 text-white"><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/15"><BookOpen/></span><div className="flex-1"><h2 className="font-black">Fill your Recipe Box</h2><p className="mt-1 text-sm text-white/75">Add 24 familiar recipes. Edit or delete any of them.</p></div><button onClick={addStarterCollection} className="rounded-lg bg-surface px-4 py-3 text-sm font-black text-basil">Add starter recipes</button></div></div>
      <div className="mb-3 flex items-center gap-2 text-xs font-bold text-ink/50"><Cloud size={15}/>{cloud ? "Synced to your account" : "Local developer storage"}</div>
      {notice ? <p className="mb-4 rounded-lg bg-sage/15 px-4 py-3 text-sm font-bold text-basil">{notice}</p> : null}
      <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search recipes or tags" className="mb-4 w-full rounded-lg border border-oat bg-surface px-4 py-3"/>
      <div className="grid gap-3">{shown.map(recipe => <article key={recipe.id} className="rounded-lg border border-oat bg-surface p-5 shadow-soft"><div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-bold">{recipe.title}</h3><p className="text-sm text-ink/60">{recipe.servings} servings · {recipe.prep} min prep · {recipe.cook} min cook</p></div><div className="flex gap-2"><button aria-label={"Edit " + recipe.title} onClick={() => setDraft(recipe)} className="grid h-10 w-10 place-items-center rounded-full bg-cream text-basil"><Pencil size={18}/></button><button aria-label={"Delete " + recipe.title} onClick={() => remove(recipe)} className="grid h-10 w-10 place-items-center rounded-full bg-cream text-berry"><Trash2 size={18}/></button></div></div><p className="mt-4 text-sm font-semibold">Ingredients</p><p className="whitespace-pre-line text-sm text-ink/70">{recipe.ingredients}</p><p className="mt-3 text-sm font-semibold">Instructions</p><p className="whitespace-pre-line text-sm text-ink/70">{recipe.instructions}</p><p className="mt-3 text-xs font-bold uppercase text-tomato">{recipe.tags}</p></article>)}{!shown.length ? <p className="rounded-lg border border-dashed border-oat p-8 text-center text-ink/55">No matching recipes.</p> : null}</div>
    </section>
  </div>;
}

