import tailwind from "@tailwindcss/postcss";

// Tailwind v4 scans from the project root; utilities used by the 高数
// pages live under src/.
export default {
  plugins: [tailwind({ base: new URL("./src", import.meta.url).pathname })],
};
