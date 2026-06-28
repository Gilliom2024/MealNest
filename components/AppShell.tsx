"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ChefHat, Home, Search, Settings, ShoppingBasket, Tags } from "lucide-react";
import { MobileNav } from "@/components/MobileNav";

const links=[{href:"/dashboard",label:"Today",icon:Home},{href:"/planner",label:"Meal plan",icon:CalendarDays},{href:"/recipes",label:"Recipe box",icon:ChefHat},{href:"/groceries",label:"Grocery list",icon:ShoppingBasket},{href:"/ai-search",label:"AI ideas",icon:Search},{href:"/deals",label:"Deals",icon:Tags}];

export function AppShell({title,children}:{title:string;children:React.ReactNode}){
  const pathname=usePathname();
  return <div className="min-h-screen bg-cream text-ink">
    <header className="sticky top-0 z-20 border-b border-oat/80 bg-surface/90 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 font-black"><span className="grid h-9 w-9 place-items-center rounded-lg bg-tomato text-white shadow-sm">M</span><span>MealNest</span></Link>
        <h1 className="text-sm font-semibold sm:text-base">{title}</h1>
        <Link href="/settings" aria-label="Appearance settings" className={"grid h-10 w-10 place-items-center rounded-full "+(pathname==="/settings"?"bg-basil text-white":"bg-cream text-basil hover:bg-oat")}><Settings size={19}/></Link>
      </div>
    </header>
    <div className="mx-auto flex max-w-6xl">
      <aside className="hidden w-56 shrink-0 px-3 py-6 md:block">
        <div className="sticky top-24">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-ink/45">Your kitchen</p>
          <nav className="grid gap-1">{links.map(({href,label,icon:Icon})=><Link key={href} href={href} className={"group flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold "+(pathname.startsWith(href)?"bg-basil text-white shadow-sm":"text-ink/65 hover:bg-surface hover:text-ink")}><Icon size={19}/>{label}</Link>)}</nav>
          <div className="mt-6 rounded-lg bg-tomato p-4 text-white"><p className="text-xs font-bold uppercase opacity-75">This week</p><p className="mt-1 text-2xl font-black">4 meals</p><p className="mt-1 text-xs opacity-80">Dinner is taking shape.</p></div>
        </div>
      </aside>
      <main className="safe-bottom min-w-0 flex-1 px-4 py-6 sm:px-6">{children}</main>
    </div>
    <MobileNav/>
  </div>
}

