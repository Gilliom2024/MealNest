import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/utils";
import { hasStripeSecret, stripe } from "@/lib/stripe";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  if (!hasStripeSecret()) return NextResponse.json({ error: "Missing STRIPE_SECRET_KEY." }, { status: 500 });
  const price = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID;
  if (!price) return NextResponse.json({ error: "Missing NEXT_PUBLIC_STRIPE_PRICE_ID." }, { status: 500 });
  const { data: profile } = await supabase.from("profiles").select("stripe_customer_id").eq("id", user.id).maybeSingle();
  let customerId = profile?.stripe_customer_id as string | undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { supabase_user_id: user.id } });
    customerId = customer.id;
    await supabase.from("profiles").upsert({ id: user.id, email: user.email, stripe_customer_id: customerId });
  }
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price, quantity: 1 }],
    subscription_data: { trial_period_days: 14, metadata: { supabase_user_id: user.id } },
    success_url: appUrl + "/dashboard",
    cancel_url: appUrl + "/subscribe",
    allow_promotion_codes: false
  });
  return NextResponse.json({ url: session.url });
}
