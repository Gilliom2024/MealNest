import Link from "next/link";

export function PublicNav() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
      <Link href="/" className="flex items-center gap-2 font-bold text-ink">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-tomato text-white">M</span>
        <span>MealNest</span>
      </Link>
      <nav className="flex items-center gap-3 text-sm font-medium">
        <Link href="/pricing" className="hidden text-ink/75 sm:inline">Pricing</Link>
        <Link href="/login" className="text-ink/75">Log in</Link>
        <Link href="/signup" className="rounded-full bg-basil px-4 py-2 text-white">Start free</Link>
      </nav>
    </header>
  );
}

