import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        mist: "#e2e8f0",
        pine: "#0f766e",
        ember: "#b91c1c",
        gold: "#d97706"
      },
      boxShadow: {
        panel: "0 24px 60px rgba(15, 23, 42, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
