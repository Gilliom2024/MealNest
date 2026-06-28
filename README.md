# MealNest

MealNest is a mobile-friendly subscription website for family meal planning. It is built with Next.js, TypeScript, Tailwind CSS, Supabase Auth/database, Stripe subscriptions, and Vercel deployment in mind.

## What is included

- Public home, pricing, signup, and login pages
- Stripe subscription/paywall page with a 14-day trial checkout route
- Logged-in dashboard with mobile bottom navigation
- Meal planner with day, week, and month views
- Recipe add, edit, and delete UI
- Grocery list generation UI with manual add, remove, and check-off controls
- AI recipe search placeholder UI only
- Settings page with theme preference UI
- Grocery deals placeholder labeled Coming Soon
- Supabase helpers, middleware paywall logic, schema, Stripe webhook, and web app manifest

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Fill in `.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PRICE_ID=
```

4. Run locally:

```bash
npm run dev
```

Open http://localhost:3000.

## Supabase setup

1. Create a Supabase project.
2. In the Supabase SQL editor, run `supabase/schema.sql`.
3. Copy the project URL and anon key into `.env.local`.
4. Copy the service role key into `.env.local`. Keep it server-side only.
5. In Auth settings, add local and production redirect URLs:
   - `http://localhost:3000/dashboard`
   - `https://your-vercel-domain.vercel.app/dashboard`

## Stripe setup

1. Create a product named MealNest.
2. Create a recurring monthly price for `$3.99/month`.
3. Put the Stripe price ID in `NEXT_PUBLIC_STRIPE_PRICE_ID`.
4. Add a webhook endpoint:
   - Local testing: use the Stripe CLI and forward to `http://localhost:3000/api/stripe/webhook`.
   - Production: use `https://your-domain.com/api/stripe/webhook`.
5. Listen for these events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
6. Put the webhook signing secret in `STRIPE_WEBHOOK_SECRET`.

The checkout route applies the 14-day free trial through `trial_period_days: 14`.

## Vercel deployment

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add every variable from `.env.example` in Vercel Project Settings.
4. Set `NEXT_PUBLIC_APP_URL` to your production URL.
5. Deploy.
6. Update Supabase redirect URLs and Stripe webhook URL to use the production domain.

## Build

```bash
npm run build
```

## Version-one boundaries

MealNest intentionally does not include grocery deals, coupons, nutrition tracking, social features, OpenAI integration, or native app code in this first version.
