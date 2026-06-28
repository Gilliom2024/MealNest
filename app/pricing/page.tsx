import Link from "next/link";
import { Check } from "lucide-react";
import { PublicNav } from "@/components/PublicNav";

export default function PricingPage() {
  const features = ["14-day free trial", "Day, week, and month meal planner", "Recipe box with tags and timing", "Grocery lists from planned meals", "Mobile-friendly home-screen experience"];
  return <div className="min-h-screen bg-cream"><PublicNav /><main className="mx-auto max-w-3xl px-5 pb-16 pt-8"><section className="rounded-3xl bg-surface p-6 shadow-soft"><p className="text-sm font-bold uppercase text-tomato">Simple pricing</p><h1 className="mt-2 text-4xl font-black">$3.99/month</h1><p className="mt-3 text-ink/65">Try MealNest free for 14 days. Cancel anytime from Stripe billing.</p><ul className="mt-6 grid gap-3">{features.map((feature) => <li key={feature} className="flex gap-3"><Check className="text-basil" /> <span>{feature}</span></li>)}</ul><Link href="/signup" className="mt-8 inline-flex rounded-full bg-basil px-6 py-3 font-bold text-white">Start free trial</Link></section></main></div>;
}

