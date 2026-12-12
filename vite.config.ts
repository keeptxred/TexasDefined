import fs from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import "./scripts/assets/materialize-generated-images.mjs";
import { bingExcludedFootballSitemapEntries } from "./src/data/high-school-football/football-sitemap.server";

// Diagnostic only: surfaces which source modules are actually retained in the main client chunk.
// Does not alter code splitting, bundle budgets, emitted assets or mandatory gates.
function reportClientMainModuleWeights(): Plugin {
  return {
    name: "texasdefined-report-client-main-modules",
    apply: "build",
    generateBundle(_output, bundle) {
      if (process.env.GITHUB_ACTIONS !== "true") return;
      const mainChunks = Object.values(bundle).filter(
        (item) => item.type === "chunk" && item.fileName.split("/").pop()?.startsWith("main-") && item.fileName.endsWith(".js"),
      );
      for (const chunk of mainChunks) {
        if (chunk.type !== "chunk") continue;
        const ranked = Object.entries(chunk.modules)
          .filter(([, detail]) => detail.renderedLength > 0)
          .sort((a, b) => b[1].renderedLength - a[1].renderedLength)
          .slice(0, 35)
          .map(([id, detail]) => `${detail.renderedLength} bytes  ${path.relative(process.cwd(), id)}`);
        console.log("[client-main-modules] " + chunk.fileName + "\\n" + ranked.join("\\n"));
      }
    },
  };
}

function governedDiscoverAssetsPlugin(): Plugin {
  return {
    name: "texasdefined-governed-discover-assets",
    apply: "build",
    buildStart() {
      const discoverDir = path.resolve("public/images/discover");
      if (!fs.existsSync(discoverDir)) return;

      for (const name of fs.readdirSync(discoverDir).filter((entry) => entry.endsWith(".webp")).sort()) {
        this.emitFile({
          type: "asset",
          fileName: `images/discover/${name}`,
          source: fs.readFileSync(path.join(discoverDir, name)),
        });
      }
    },
  };
}

// Generate only this immutable, release-governed XML feed at build time.
// Keep HTTP routing and host/SEO policy in the Worker; the public Google
// sitemap and freshness-sensitive Explore sitemap are deliberately unchanged.
function buildBingFootballSitemap(): Plugin {
  const publicId = "virtual:td-bing-football-sitemap";
  const resolvedId = "\0" + publicId;
  return {
    name: "texasdefined-build-bing-football-sitemap",
    resolveId(id) {
      return id === publicId ? resolvedId : undefined;
    },
    load(id) {
      if (id !== resolvedId) return;
      const { paths } = bingExcludedFootballSitemapEntries();
      const origin = "https://texasdefined.com";
      const escapeXml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        paths.map((path) => `  <url><loc>${escapeXml(origin + path)}</loc></url>`).join('\n') +
        '\n</urlset>\n';
      return "export const xml = " + JSON.stringify(xml) + ";";
    },
  };
}

// Cloudflare Builds production smoke marker: safe no-op source change.
export default defineConfig({
  plugins: [
    governedDiscoverAssetsPlugin(),
    buildBingFootballSitemap(),
    reportClientMainModuleWeights(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      router: {
        autoCodeSplitting: false,
      },
      // Isolated static-HTML experiment only. Keep normal production builds
      // and routing unchanged: invoking this probe is not approval to deploy
      // the generated asset. Do not enable it on the production workflow.
      ...(process.env.TD_PRERENDER_PROBE === "1" ? {
        prerender: {
          enabled: true,
          autoStaticPathsDiscovery: false,
          autoSubfolderIndex: false,
          crawlLinks: false,
          concurrency: 1,
          failOnError: true,
          retryCount: 0,
          maxRedirects: 0,
          filter: ({ path }: { path: string }) => path === "/about",
        },
        pages: [{ path: "/about", prerender: { enabled: true, outputPath: "/about.html" } }],
      } : {}),
    }),
    tsConfigPaths(),
    tailwindcss(),
    viteReact(),
  ],
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
  },
});
