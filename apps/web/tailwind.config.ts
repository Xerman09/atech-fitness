import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        atech: {
          bg: "#0F172A",
          surface: "#1E293B",
          emerald: "#10B981",
          cyan: "#06B6D4",
          amber: "#F59E0B",
          rose: "#E11D48",
          sos: "#F43F5E"
        }
      }
    }
  },
  plugins: []
};

export default config;
