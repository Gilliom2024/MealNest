import { CheckoutButton } from "@/components/CheckoutButton";
import { AppShell } from "@/components/AppShell";

export default function SubscribePage() {
  return <AppShell title="Subscription"><section className="mx-auto max-w-xl rounded-3xl bg-surface p-6 text-center shadow-soft"><p className="text-sm font-bold uppercase text-tomato">Unlock MealNest</p><h1 className="mt-2 text-3xl font-black">Start your 14-day free trial</h1><p className="mt-3 text-ink/65">After the trial, MealNest is $3.99/month. Stripe handles checkout and billing securely.</p><div className="mt-7"><CheckoutButton /></div></section></AppShell>;
}

