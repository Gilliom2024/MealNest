import Link from "next/link";
import { Suspense } from "react";
import { PublicNav } from "@/components/PublicNav";
import { AuthForm } from "@/components/AuthForm";

export default function SignupPage() {
  return <div className="min-h-screen bg-cream"><PublicNav /><main className="px-5 py-8"><div className="mx-auto mb-6 max-w-md text-center"><h1 className="text-3xl font-black">Create your MealNest</h1><p className="mt-2 text-ink/65">Start planning dinners with a 14-day free trial.</p></div><Suspense><AuthForm mode="signup" /></Suspense><p className="mt-5 text-center text-sm text-ink/60">Already have an account? <Link className="font-bold text-basil" href="/login">Log in</Link></p></main></div>;
}

