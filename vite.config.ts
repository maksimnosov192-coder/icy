import { defineConfig } from "vite"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

export default defineConfig({
  base: "./",
  plugins: [tailwindcss()],
  optimizeDeps: { exclude: ["open-bot-avatar", "open-bot-avatar/dom", "open-bot-avatar/materials/fluffy", "open-bot-avatar/materials/glass"] },
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
})
