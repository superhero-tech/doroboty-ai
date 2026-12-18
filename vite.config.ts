import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { localSqlite } from "./src/features/prototype/sqlite-server";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), mode !== "browser" && localSqlite()],
  base: "./",
  server: {
    host: "127.0.0.1",
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.doroboty/**"] },
    watch: { ignored: ["**/.doroboty/**"] },
  },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
}));
