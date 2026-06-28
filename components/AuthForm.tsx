"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const params = useSearchParams();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const supabase = createClient();
    const next = params.get("next") || "/dashboard";
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/dashboard" } })
      : await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (result.error) { setMessage(result.error.message); return; }
    if (mode === "signup" && !result.data.session) setMessage("Check your email to confirm your account, then log in.");
    else router.push(next);
  }

  return (
    <form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl bg-surface p-5 shadow-soft">
      <label className="text-sm font-semibold">Email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-2xl border border-oat bg-cream px-4 py-3 outline-none focus:border-basil" /></label>
      <label className="text-sm font-semibold">Password<input required minLength={6} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-2xl border border-oat bg-cream px-4 py-3 outline-none focus:border-basil" /></label>
      {message ? <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-berry">{message}</p> : null}
      <Button disabled={loading}>{loading ? "Working..." : mode === "signup" ? "Create account" : "Log in"}</Button>
    </form>
  );
}

