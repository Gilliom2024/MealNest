"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicNav } from "@/components/PublicNav";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) { setMessage(error.message); return; }
    router.push("/dashboard");
  }

  return <div className="min-h-screen bg-cream"><PublicNav /><main className="px-5 py-8"><div className="mx-auto mb-6 max-w-md text-center"><h1 className="text-3xl font-black">Choose a new password</h1><p className="mt-2 text-ink/65">Use at least six characters.</p></div><form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl bg-surface p-5 shadow-soft"><label className="text-sm font-semibold">New password<input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-2xl border border-oat bg-cream px-4 py-3 outline-none focus:border-basil" /></label>{message ? <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-berry">{message}</p> : null}<Button disabled={loading}>{loading ? "Saving..." : "Save new password"}</Button></form></main></div>;
}
