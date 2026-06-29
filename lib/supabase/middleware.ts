import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedRoutes = ["/dashboard", "/planner", "/recipes", "/groceries", "/ai-search", "/settings", "/deals", "/subscribe"];
const paidRoutes = ["/dashboard", "/planner", "/recipes", "/groceries", "/ai-search", "/deals"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const pathname = request.nextUrl.pathname;
  const isLocalDev = process.env.NODE_ENV !== "production" && ["localhost", "127.0.0.1"].includes(request.nextUrl.hostname);

  if (isLocalDev) {
    return response;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    if (protectedRoutes.some((route) => pathname.startsWith(route))) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    return response;
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value; },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options });
          response = NextResponse.next({ request });
          response.cookies.set({ name, value, ...options });
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: "", ...options });
          response = NextResponse.next({ request });
          response.cookies.set({ name, value: "", ...options });
        }
      }
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const requiresUser = protectedRoutes.some((route) => pathname.startsWith(route));
  if (requiresUser && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && paidRoutes.some((route) => pathname.startsWith(route))) {
    const [{ data: profile }, { data }] = await Promise.all([
      supabase.from("profiles").select("free_access").eq("id", user.id).maybeSingle(),
      supabase
        .from("subscriptions")
        .select("status, trial_ends_at, current_period_end")
        .eq("user_id", user.id)
        .maybeSingle()
    ]);
    const now = Date.now();
    const trialValid = data?.trial_ends_at ? new Date(data.trial_ends_at).getTime() > now : false;
    const periodValid = data?.current_period_end ? new Date(data.current_period_end).getTime() > now : false;
    const active = profile?.free_access === true || (data && ["active", "trialing"].includes(data.status) && (trialValid || periodValid || data.status === "active"));
    if (!active) {
      const url = request.nextUrl.clone();
      url.pathname = "/subscribe";
      return NextResponse.redirect(url);
    }
  }

  return response;
}
