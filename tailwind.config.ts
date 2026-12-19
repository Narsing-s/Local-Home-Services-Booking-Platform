import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#17251f", forest: "#176b50", lime: "#d8f36a", paper: "#f7f8f4" }, boxShadow: { soft: "0 18px 50px rgba(23,37,31,.08)" } } },
  plugins: []
};
export default config;