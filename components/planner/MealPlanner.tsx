"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Coffee, Cookie, Plus, Sandwich, Trash2, Utensils } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { authenticatedClient, isDatabaseId } from "@/lib/supabase/data";

type MealSlot = "Breakfast" | "Lunch" | "Dinner" | "Snack";
type Meal = { id: string; day: string; name: string; note: string; source: string; slot: MealSlot; recipeId?: string };
type SavedRecipe = { id: string; title: string; ingredients: string };

const starterRecipes: SavedRecipe[] = [{ id: "starter-1001", title: "Lemon chicken bowls", ingredients: "Chicken, rice, lemon, cucumber, yogurt" }];
const slots = [
  { name: "Breakfast" as const, icon: Coffee, style: "bg-tomato/15 text-tomato" },
  { name: "Lunch" as const, icon: Sandwich, style: "bg-sage/20 text-basil" },
  { name: "Dinner" as const, icon: Utensils, style: "bg-basil text-white" },
  { name: "Snack" as const, icon: Cookie, style: "bg-berry/15 text-berry" }
];

const starter: Meal[] = [{ id: "local-starter", day: format(new Date(), "yyyy-MM-dd"), name: "Turkey taco night", note: "Use pantry salsa", source: "Saved recipe", slot: "Dinner" }];

export function MealPlanner() {
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [anchor, setAnchor] = useState(new Date());
  const [meals, setMeals] = useState<Meal[]>(starter);
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [slot, setSlot] = useState<MealSlot>("Dinner");
  const [recipes, setRecipes] = useState<SavedRecipe[]>(starterRecipes);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [sourceId, setSourceId] = useState("starter-1001");

  useEffect(() => {
    async function loadData() {
      const cachedRecipes = localStorage.getItem("mealnest-recipes");
      if (cachedRecipes) {
        const parsedRecipes = JSON.parse(cachedRecipes) as SavedRecipe[];
        setRecipes(parsedRecipes);
        if (parsedRecipes[0]) setSourceId(String(parsedRecipes[0].id));
      }
      const cachedMeals = localStorage.getItem("mealnest-meals");
      if (cachedMeals) {
        const parsed = JSON.parse(cachedMeals) as Array<Omit<Meal, "slot"> & { slot?: MealSlot }>;
        setMeals(parsed.map(meal => ({ ...meal, slot: meal.slot || "Dinner" })));
      }
      const account = await authenticatedClient();
      if (!account) return;
      const [{ data: recipeRows }, { data: mealRows }] = await Promise.all([
        account.supabase.from("recipes").select("id,title,ingredients").order("title"),
        account.supabase.from("meal_plans").select("*").order("planned_for")
      ]);
      if (recipeRows?.length) {
        const cloudRecipes = recipeRows.map(row => ({ id: String(row.id), title: row.title, ingredients: row.ingredients || "" }));
        setRecipes(cloudRecipes);
        setSourceId(current => cloudRecipes.some(recipe => recipe.id === current) ? current : cloudRecipes[0].id);
      }
      if (mealRows) setMeals(mealRows.map(row => ({ id: String(row.id), day: row.planned_for, name: row.meal_name, note: row.note || "", source: row.recipe_id ? "Recipe box" : "Custom", slot: (row.meal_slot || "Dinner") as MealSlot, recipeId: row.recipe_id || undefined })));
    }
    loadData();
    window.addEventListener("mealnest-recipes-updated", loadData);
    window.addEventListener("focus", loadData);
    return () => { window.removeEventListener("mealnest-recipes-updated", loadData); window.removeEventListener("focus", loadData); };
  }, []);
  useEffect(() => { localStorage.setItem("mealnest-meals", JSON.stringify(meals)); }, [meals]);

  const days = useMemo(() => {
    const count = view === "day" ? 1 : view === "week" ? 7 : 30;
    const first = view === "day" ? anchor : startOfWeek(anchor, { weekStartsOn: 1 });
    return Array.from({ length: count }, (_, index) => addDays(first, index));
  }, [view, anchor]);

  function move(direction: number) {
    setAnchor(addDays(anchor, direction * (view === "day" ? 1 : view === "week" ? 7 : 30)));
  }

  async function addMeal() {
    const selectedRecipe = recipes.find(recipe => recipe.id === sourceId);
    const customName = name.trim();
    const mealName = customName || selectedRecipe?.title || "";
    if (!mealName) return;
    const account = await authenticatedClient();
    if (account) {
      const { data, error } = await account.supabase.from("meal_plans").insert({ user_id: account.user.id, recipe_id: customName || !isDatabaseId(selectedRecipe?.id) ? null : selectedRecipe?.id, planned_for: date, meal_name: mealName, note: note.trim(), meal_slot: slot }).select().single();
      if (!error && data) setMeals([...meals, { id: data.id, day: data.planned_for, name: data.meal_name, note: data.note || "", source: data.recipe_id ? "Recipe box" : "Custom", slot: data.meal_slot as MealSlot, recipeId: data.recipe_id || undefined }]);
    } else setMeals([...meals, { id: crypto.randomUUID(), day: date, name: mealName, note: note.trim(), source: customName ? "Custom" : "Recipe box", slot, recipeId: customName ? undefined : selectedRecipe?.id }]);
    setName("");
    setNote("");
  }

  async function removeMeal(meal: Meal) {
    const account = await authenticatedClient();
    if (account && isDatabaseId(meal.id)) await account.supabase.from("meal_plans").delete().eq("id", meal.id).eq("user_id", account.user.id);
    setMeals(meals.filter(item => item.id !== meal.id));
  }

  return <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
    <section className="h-fit rounded-lg border border-oat bg-surface p-5 shadow-soft lg:sticky lg:top-24">
      <div className="mb-5 grid grid-cols-3 rounded-lg bg-cream p-1 text-sm font-semibold">{(["day", "week", "month"] as const).map(item => <button key={item} onClick={() => setView(item)} className={"rounded-md px-3 py-2 capitalize " + (view === item ? "bg-basil text-white" : "text-ink/65 hover:bg-surface")}>{item}</button>)}</div>
      <div className="grid gap-4">
        <label className="text-sm font-semibold">Plan for<input type="date" value={date} onChange={event => setDate(event.target.value)} className="mt-2 w-full rounded-lg border border-oat bg-cream px-4 py-3" /></label>
        <fieldset><legend className="mb-2 text-sm font-semibold">Which meal?</legend><div className="grid grid-cols-2 gap-2">{slots.map(({ name: mealSlot, icon: Icon, style }) => <button type="button" key={mealSlot} onClick={() => setSlot(mealSlot)} aria-pressed={slot === mealSlot} className={"flex items-center gap-2 rounded-lg border px-3 py-3 text-sm font-bold " + (slot === mealSlot ? style + " border-current ring-2 ring-current/10" : "border-oat bg-cream text-ink/60 hover:border-basil")}><Icon size={18}/>{mealSlot}</button>)}</div></fieldset>
        <label className="text-sm font-semibold">Recipe from your Recipe Box<select value={sourceId} onChange={event => setSourceId(event.target.value)} disabled={!recipes.length} className="mt-2 w-full rounded-lg border border-oat bg-cream px-4 py-3 disabled:opacity-60">{recipes.length ? recipes.map(recipe => <option key={recipe.id} value={recipe.id}>{recipe.title}</option>) : <option>Add a recipe first</option>}</select></label>
        <label className="text-sm font-semibold">Or custom meal<input value={name} onChange={event => setName(event.target.value)} placeholder="Cereal, sandwiches, takeout..." className="mt-2 w-full rounded-lg border border-oat bg-cream px-4 py-3" /></label>
        <label className="text-sm font-semibold">Note<textarea value={note} onChange={event => setNote(event.target.value)} placeholder="Pack for work, use leftovers..." className="mt-2 min-h-20 w-full rounded-lg border border-oat bg-cream px-4 py-3" /></label>
        <Button onClick={addMeal} className="gap-2"><Plus size={18}/>Add {slot.toLowerCase()}</Button>
      </div>
    </section>
    <section>
      <div className="mb-4 flex items-center justify-between"><button onClick={() => move(-1)} aria-label="Previous dates" className="grid h-10 w-10 place-items-center rounded-full border border-oat bg-surface"><ChevronLeft/></button><h2 className="text-center font-bold">{format(days[0], "MMM d")} - {format(days[days.length - 1], "MMM d, yyyy")}</h2><button onClick={() => move(1)} aria-label="Next dates" className="grid h-10 w-10 place-items-center rounded-full border border-oat bg-surface"><ChevronRight/></button></div>
      <div className={view === "month" ? "grid gap-2 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-3"}>{days.map(day => {
        const key = format(day, "yyyy-MM-dd");
        const dayMeals = meals.filter(meal => meal.day === key).sort((a, b) => slots.findIndex(item => item.name === a.slot) - slots.findIndex(item => item.name === b.slot));
        return <article key={key} className="rounded-lg border border-oat bg-surface p-4 shadow-soft">
          <button className="mb-3 flex w-full items-center gap-2 text-left font-semibold" onClick={() => setDate(key)}><CalendarDays size={18} className="text-tomato"/>{format(day, "EEE, MMM d")}</button>
          {dayMeals.length ? dayMeals.map(meal => {
            const mealSlot = slots.find(item => item.name === meal.slot) || slots[2];
            const Icon = mealSlot.icon;
            return <div key={meal.id} className="mb-2 flex items-start gap-3 rounded-lg bg-cream p-3"><span className={"grid h-9 w-9 shrink-0 place-items-center rounded-lg " + mealSlot.style}><Icon size={17}/></span><div className="min-w-0 flex-1"><p className="text-xs font-black uppercase text-ink/45">{meal.slot}</p><p className="font-semibold">{meal.name}</p><p className="text-sm text-ink/60">{meal.source}{meal.note ? " - " + meal.note : ""}</p></div><button aria-label={"Remove " + meal.slot.toLowerCase()} onClick={() => removeMeal(meal)} className="text-berry"><Trash2 size={17}/></button></div>;
          }) : <button onClick={() => setDate(key)} className="w-full rounded-lg border border-dashed border-oat p-3 text-left text-sm text-ink/55 hover:border-basil hover:text-basil">+ Add breakfast, lunch, dinner, or snack</button>}
        </article>;
      })}</div>
    </section>
  </div>;
}






