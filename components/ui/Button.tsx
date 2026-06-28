"use client";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

export function Button({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn("inline-flex min-h-11 items-center justify-center rounded-lg bg-basil px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-basil/90 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60", className)} {...props} />;
}

