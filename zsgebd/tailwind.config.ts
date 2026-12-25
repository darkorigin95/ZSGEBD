import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: {
    colors: { ink: "#14213d", brand: "#0b6e4f", accent: "#f2b705", paper: "#fbfaf7" },
    fontFamily: { sans: ["var(--font-ethiopic)", "system-ui", "sans-serif"] },
  } },
} satisfies Config;
