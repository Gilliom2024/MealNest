import Link from "next/link";
import { Suspense } from "react";
import { PublicNav } from "@/components/PublicNav";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return <div className="min-h-screen bg-cream"><PublicNav /><main className="px-5 py-8"><div className="mx-auto mb-6 max-w-md text-center"><h1 className="text-3xl font-black">Welcome back</h1><p className="mt-2 text-ink/65">Log in to your planner, recipes, and grocery list.</p></div><Suspense><AuthForm mode="login" /></Suspense><p className="mt-5 text-center text-sm text-ink/60"><Link className="font-bold text-basil" href="/forgot-password">Forgot password?</Link></p><p className="mt-3 text-center text-sm text-ink/60">New here? <Link className="font-bold text-basil" href="/signup">Create an account</Link></p></main></div>;
}

