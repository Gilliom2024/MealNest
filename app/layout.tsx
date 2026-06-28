import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MealNest",
  description: "Simple family meal planning with recipes and grocery lists.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "MealNest", statusBarStyle: "default" }
};

export const viewport: Viewport = { themeColor: "#FFF8ED" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}

