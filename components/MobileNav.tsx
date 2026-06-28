"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ChefHat, Home, Search, ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/planner", label: "Plan", icon: CalendarDays },
  { href: "/recipes", label: "Recipes", icon: ChefHat },
  { href: "/groceries", label: "List", icon: ShoppingBasket },
  { href: "/ai-search", label: "AI", icon: Search }
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-oat bg-surface/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-soft backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1 py-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return <Link key={href} href={href} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-ink/60", active && "bg-cream text-basil")}><Icon size={20} aria-hidden /><span>{label}</span></Link>;
        })}
      </div>
    </nav>
  );
}

