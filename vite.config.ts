import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  const root = fileURLToPath(new URL(".", import.meta.url));
  const env = loadEnv(mode, root, "");

  // Local server functions need unprefixed variables too. Deployment-provided
  // values take precedence; only VITE_* values are compiled into browser code.
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  const publicDefines = Object.fromEntries(
    Object.entries(loadEnv(mode, root, "VITE_")).map(([key, value]) => [
      `import.meta.env.${key}`,
      JSON.stringify(value),
    ]),
  );

  // Keep the hosted Worker output compatible while defaulting external builds
  // to Vercel. NITRO_PRESET can explicitly select another standard Nitro target.
  const hostedBuild = process.env["LOVABLE_SANDBOX"] === "1" ||
    Boolean(process.env["DEV_SERVER__PROJECT_PATH"]);
  const preset = hostedBuild ? "cloudflare-module" :
    (process.env["NITRO_PRESET"] || "vercel");

  return {
    define: publicDefines,
    css: { transformer: "lightningcss" },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
      dedupe: [
        "react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime",
        "@tanstack/react-query", "@tanstack/query-core",
      ],
    },
    plugins: [
      tailwindcss(),
      tsconfigPaths({ projects: ["./tsconfig.json"] }),
      tanstackStart({
        server: { entry: "server" },
        importProtection: {
          behavior: "error",
          client: { files: ["**/server/**"], specifiers: ["server-only"] },
        },
      }),
      ...(command === "build" ? [nitro({
        preset,
        ...(preset === "cloudflare-module" ? {
          noExternals: true,
          output: { dir: "dist", serverDir: "dist/server", publicDir: "dist/client" },
          cloudflare: { nodeCompat: true, deployConfig: true },
        } : {}),
      })] : []),
      react(),
    ],
    optimizeDeps: {
      include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"],
    },
    server: { host: "::", port: 8080, strictPort: true },
  };
});

