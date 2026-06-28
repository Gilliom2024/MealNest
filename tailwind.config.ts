import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cream: "rgb(var(--cream) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        oat: "rgb(var(--oat) / <alpha-value>)",
        sage: "rgb(var(--sage) / <alpha-value>)",
        basil: "rgb(var(--basil) / <alpha-value>)",
        tomato: "rgb(var(--tomato) / <alpha-value>)",
        berry: "rgb(var(--berry) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)"
      },
      boxShadow: { soft: "0 10px 32px rgba(40, 54, 44, 0.09)" }
    }
  },
  plugins: []
};
export default config;

