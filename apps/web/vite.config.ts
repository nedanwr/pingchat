import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// TARGET=cloudflare builds a Worker; otherwise a Node server run by srvx.
const cloudflareTarget = process.env.TARGET === "cloudflare";

export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    cloudflareTarget &&
      cloudflare({
        viteEnvironment: { name: "ssr" },
        configPath: "../../deploy/cloudflare/wrangler.jsonc",
      }),
    tanstackStart(),
    viteReact(),
  ],
  // The Node build bundles all dependencies so the Docker image needs no
  // node_modules.
  ssr: {
    noExternal: !cloudflareTarget && command === "build" ? true : ["@convex-dev/better-auth"],
  },
}));
