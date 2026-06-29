"use client";

import Link from "next/link";
import { useState } from "react";
import { PublicNav } from "@/components/PublicNav";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });
    setLoading(false);
    setMessage(error ? error.message : "Check your email for a password reset link.");
  }

  return <div className="min-h-screen bg-cream"><PublicNav /><main className="px-5 py-8"><div className="mx-auto mb-6 max-w-md text-center"><h1 className="text-3xl font-black">Reset your password</h1><p className="mt-2 text-ink/65">We will email you a secure reset link.</p></div><form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl bg-surface p-5 shadow-soft"><label className="text-sm font-semibold">Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-2xl border border-oat bg-cream px-4 py-3 outline-none focus:border-basil" /></label>{message ? <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-berry">{message}</p> : null}<Button disabled={loading}>{loading ? "Sending..." : "Send reset link"}</Button></form><p className="mt-5 text-center text-sm"><Link className="font-bold text-basil" href="/login">Back to login</Link></p></main></div>;
}
