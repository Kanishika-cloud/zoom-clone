import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        zoom: { DEFAULT: "#0B5CFF", dark: "#0845BF", light: "#E8F0FF" },
        orange: { zoom: "#FF742E", hover: "#E8631F" },
        room: { DEFAULT: "#1C1C1C", bar: "#232323", panel: "#2D2D2D", line: "#3A3A3A" },
        ink: { DEFAULT: "#0E1B3D", muted: "#5B6477" },
      },
      fontFamily: { sans: ["Lato", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
