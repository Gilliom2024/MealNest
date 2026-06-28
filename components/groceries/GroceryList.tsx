"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, addWeeks, endOfMonth, format, parseISO, startOfMonth, startOfWeek } from "date-fns";
import { CalendarRange, Plus, RefreshCcw, ShoppingBasket, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { authenticatedClient } from "@/lib/supabase/data";

type Item = { id: string; name: string; checked: boolean };
type PlannedMeal = { day: string; name: string; recipeId?: number };
type Recipe = { id?: number; title: string; ingredients: string };

const rangeOptions = ["today", "this week", "next week", "two weeks", "month", "custom date range"];
const starterRecipes: Recipe[] = [{ title: "Lemon chicken bowls", ingredients: "Chicken, rice, lemon, cucumber, yogurt" }];

export function GroceryList() {
  const today = format(new Date(), "yyyy-MM-dd");
  const [range, setRange] = useState("this week");
  const [customStart, setCustomStart] = useState(today);
  const [customEnd, setCustomEnd] = useState(format(addDays(new Date(), 7), "yyyy-MM-dd"));
  const [items, setItems] = useState<Item[]>([]);
  const [manual, setManual] = useState("");
  const [message, setMessage] = useState("Choose a date range, then generate from your planned meals.");
  const [loaded, setLoaded] = useState(false);

  const checked = useMemo(() => items.filter(item => item.checked).length, [items]);

  useEffect(() => {
    async function load() {
      const saved = localStorage.getItem("mealnest-groceries");
      if (saved) setItems(JSON.parse(saved));
      const account = await authenticatedClient();
      if (account) {
        const { data } = await account.supabase.from("grocery_items").select("*").order("created_at");
        if (data) setItems(data.map(row => ({ id: String(row.id), name: row.quantity ? row.name + " " + row.quantity : row.name, checked: Boolean(row.checked) })));
      }
      setLoaded(true);
    }
    load();
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem("mealnest-groceries", JSON.stringify(items));
  }, [items, loaded]);

  async function commit(next: Item[]) {
    setItems(next);
    const account = await authenticatedClient();
    if (!account) return;
    await account.supabase.from("grocery_items").delete().eq("user_id", account.user.id);
    if (!next.length) return;
    const { data } = await account.supabase.from("grocery_items").insert(next.map(item => ({ user_id: account.user.id, name: item.name, checked: item.checked }))).select();
    if (data) setItems(data.map(row => ({ id: String(row.id), name: row.name, checked: Boolean(row.checked) })));
  }

  async function addManual() {
    if (!manual.trim()) return;
    await commit([...items, { id: crypto.randomUUID(), name: manual.trim(), checked: false }]);
    setManual("");
    setMessage("");
  }

  function getDates() {
    const now = new Date();
    if (range === "today") return [today, today];
    if (range === "this week") {
      const start = startOfWeek(now, { weekStartsOn: 1 });
      return [format(start, "yyyy-MM-dd"), format(addDays(start, 6), "yyyy-MM-dd")];
    }
    if (range === "next week") {
      const start = addWeeks(startOfWeek(now, { weekStartsOn: 1 }), 1);
      return [format(start, "yyyy-MM-dd"), format(addDays(start, 6), "yyyy-MM-dd")];
    }
    if (range === "two weeks") return [today, format(addDays(now, 13), "yyyy-MM-dd")];
    if (range === "month") return [format(startOfMonth(now), "yyyy-MM-dd"), format(endOfMonth(now), "yyyy-MM-dd")];
    return [customStart, customEnd];
  }

  async function regenerate() {
    const meals = JSON.parse(localStorage.getItem("mealnest-meals") || "[]") as PlannedMeal[];
    const recipes = JSON.parse(localStorage.getItem("mealnest-recipes") || JSON.stringify(starterRecipes)) as Recipe[];
    const [start, end] = getDates();
    if (!start || !end || parseISO(start) > parseISO(end)) {
      setMessage("Choose a valid start and end date.");
      return;
    }

    const planned = meals.filter(meal => meal.day >= start && meal.day <= end);
    const ingredients: string[] = [];
    planned.forEach(meal => {
      const recipe = recipes.find(item => meal.recipeId ? item.id === meal.recipeId : item.title.trim().toLowerCase() === meal.name.trim().toLowerCase());
      if (recipe) ingredients.push(...recipe.ingredients.split(/[\n,]+/).map(item => item.trim()).filter(Boolean));
    });

    const combined = new Map<string, { name: string; count: number }>();
    ingredients.forEach(ingredient => {
      const key = ingredient.toLowerCase();
      const current = combined.get(key);
      combined.set(key, current ? { ...current, count: current.count + 1 } : { name: ingredient, count: 1 });
    });

    const generated = Array.from(combined.values()).map((ingredient, index) => ({
      id: crypto.randomUUID(),
      name: ingredient.count > 1 ? ingredient.name + " x" + ingredient.count : ingredient.name,
      checked: false
    }));
    await commit(generated);

    if (!planned.length) setMessage("No meals are planned in that date range yet.");
    else if (!generated.length) setMessage("Your planned meals do not have matching saved recipes with ingredients.");
    else setMessage("Added ingredients from " + planned.length + (planned.length === 1 ? " planned meal." : " planned meals."));
  }

  return <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
    <section className="h-fit rounded-lg border border-oat bg-surface p-5 shadow-soft">
      <div className="mb-4 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-tomato text-white"><CalendarRange size={20}/></span><div><h2 className="font-black">Build your list</h2><p className="text-xs text-ink/55">From recipes in your meal plan</p></div></div>
      <label className="text-sm font-semibold">Date range<select value={range} onChange={event => setRange(event.target.value)} className="mt-2 w-full rounded-lg border border-oat bg-cream px-4 py-3">{rangeOptions.map(option => <option key={option}>{option}</option>)}</select></label>
      {range === "custom date range" ? <div className="mt-3 grid grid-cols-2 gap-2"><label className="text-xs font-bold">Start<input type="date" value={customStart} onChange={event => setCustomStart(event.target.value)} className="mt-1 w-full rounded-lg border border-oat bg-cream p-2" /></label><label className="text-xs font-bold">End<input type="date" value={customEnd} onChange={event => setCustomEnd(event.target.value)} className="mt-1 w-full rounded-lg border border-oat bg-cream p-2" /></label></div> : null}
      <Button onClick={regenerate} className="mt-4 w-full gap-2"><RefreshCcw size={18}/>Generate from meals</Button>
      <div className="my-5 h-px bg-oat"/>
      <label className="text-sm font-semibold">Add something else</label><div className="mt-2 flex gap-2"><input value={manual} onChange={event => setManual(event.target.value)} placeholder="Milk, apples, paper towels..." onKeyDown={event => { if (event.key === "Enter") addManual(); }} className="min-w-0 flex-1 rounded-lg border border-oat bg-cream px-4 py-3" /><button onClick={addManual} aria-label="Add item" className="grid h-12 w-12 place-items-center rounded-lg bg-basil text-white"><Plus size={20}/></button></div>
    </section>
    <section className="rounded-lg border border-oat bg-surface p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-black">Grocery list</h2><p className="text-sm text-ink/55">{checked}/{items.length} checked</p></div>{checked > 0 ? <button onClick={() => commit(items.filter(item => !item.checked))} className="flex items-center gap-1 text-sm font-bold text-berry"><X size={16}/>Clear checked</button> : null}</div>
      {message ? <p className="mb-4 rounded-lg bg-sage/15 px-4 py-3 text-sm font-semibold text-basil">{message}</p> : null}
      <div className="grid gap-2">{items.map(item => <div key={item.id} className="flex items-center gap-3 rounded-lg border border-oat bg-cream p-3"><input type="checkbox" checked={item.checked} onChange={() => commit(items.map(candidate => candidate.id === item.id ? { ...candidate, checked: !candidate.checked } : candidate))} className="h-5 w-5 accent-basil" /><span className={item.checked ? "flex-1 text-ink/45 line-through" : "flex-1 font-medium"}>{item.name}</span><button aria-label={"Remove " + item.name} onClick={() => commit(items.filter(candidate => candidate.id !== item.id))} className="text-berry"><Trash2 size={18}/></button></div>)}</div>
      {!items.length ? <div className="grid min-h-64 place-items-center text-center"><div><ShoppingBasket className="mx-auto text-tomato" size={40}/><p className="mt-3 font-black">Your list is empty</p><p className="mt-1 max-w-xs text-sm text-ink/55">Plan meals with saved recipes, then generate ingredients here.</p></div></div> : null}
    </section>
  </div>;
}



