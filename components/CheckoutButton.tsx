"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function CheckoutButton() {
  const [loading, setLoading] = useState(false);
  async function startCheckout() {
    setLoading(true);
    const response = await fetch("/api/stripe/checkout", { method: "POST" });
    const data = await response.json();
    setLoading(false);
    if (data.url) window.location.href = data.url;
    else alert(data.error || "Unable to start checkout.");
  }
  return <Button onClick={startCheckout} disabled={loading}>{loading ? "Opening Stripe..." : "Start 14-day free trial"}</Button>;
}

