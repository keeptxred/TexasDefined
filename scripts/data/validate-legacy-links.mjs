import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const ROOTS = ["src", "public"];
const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".html",
  ".txt",
  ".xml",
  ".css",
]);

const FORBIDDEN = [
  { label: "KeepTXRed domain", pattern: /(?:https?:\/\/)?(?:www\.)?keeptxred\.com/gi },
  { label: "KeepTXRed brand", pattern: /\bkeep\s*tx\s*red\b/gi },
  { label: "legacy repository", pattern: /texas-heartland-hub/gi },
];

// These paths intentionally describe cross-site ownership, shared contracts,
// server-side commerce bridges, private governance tooling, explicit editorial
// handoffs to KeepTXRed for policy/statutory coverage, or the narrowly governed
// server-only Texas Defined AI government bridge. They are not accidental
// consumer-facing legacy-brand leaks.
const ALLOWED_PREFIXES = [
  "src/shared/platform-core/",
  "src/components/admin/",
  "src/routes/admin.",
  "src/routes/api.",
];

const ALLOWED_FILES = new Set([
  "src/brand/types.ts",
  "src/data/fixtures/texas-life-split.ts",
  "src/data/knowledge-graph/relationships.ts",
  "src/data/shop-products-remote.ts",
  "src/data/texas-data-sources.ts",
  "src/data/types.ts",
  "src/domain/validation/schemas.ts",
  "src/lib/brand-route-ownership.ts",
  // Intentional server-only sibling-site government bridge. Keep this list
  // exact: broad src/lib allowlisting would weaken the brand-separation gate.
  // Protected GitHub OIDC identity must name the repository's exact GitHub
  // owner. These two server-only files require that literal identifier for
  // JWT signature and claim validation, never for visitor-facing links.
  "src/lib/github-oidc-jwt.server.ts",
  "src/lib/github-oidc-jwt.server.test.ts",
  "src/lib/keeptxred-government.server.ts",
  "src/lib/texas-defined-government-ai.server.ts",
  "src/lib/texas-defined-government-ai.contract.test.ts",
  "src/routes/api/public/store-products.ts",
  "src/routes/llms[.]txt.ts",
  "src/routes/texas-attorney-general.tsx",
  "src/routes/texas-secretary-of-state.tsx",
  "src/routes/texas-comptroller.tsx",
  "src/routes/texas-dps.tsx",
  "src/routes/texas-unemployment.tsx",
  "src/routes/texas-data.tsx",
  "src/routes/texas-resources.tsx",
  "src/styles.css",
]);

function isIntentionalCrossSiteReference(file) {
  return ALLOWED_FILES.has(file) || ALLOWED_PREFIXES.some((prefix) => file.startsWith(prefix));
}

// Permit exactly the existing non-display acquisition classifier statement.
// This is a privacy-safe cohort label, not a link, page brand, or permission
// for any other reference in this file or any other file.
function isIntentionalAcquisitionAttribution(file, label, line) {
  return file === "src/platform/acquisition-source.ts" &&
    (label === "KeepTXRed domain" || label === "KeepTXRed brand") &&
    line.trim() === "if (host === 'keeptxred.com' || utm === 'keeptxred') return 'keeptxred';";
}

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
    } else if (TEXT_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }

  return files;
}

const files = (await Promise.all(ROOTS.map(collectFiles))).flat();
const failures = [];

for (const file of files) {
  const relativeFile = relative(process.cwd(), file);
  if (isIntentionalCrossSiteReference(relativeFile)) continue;

  const content = await readFile(file, "utf8");
  const lines = content.split(/\r?\n/);

  for (const { label, pattern } of FORBIDDEN) {
    pattern.lastIndex = 0;
    for (let index = 0; index < lines.length; index += 1) {
      pattern.lastIndex = 0;
      if (pattern.test(lines[index]) && !isIntentionalAcquisitionAttribution(relativeFile, label, lines[index])) {
        failures.push({
          file: relativeFile,
          line: index + 1,
          label,
          excerpt: lines[index].trim().slice(0, 180),
        });
      }
    }
  }
}

if (failures.length > 0) {
  console.error("Accidental KeepTXRed references were found in TexasDefined public content or application files:\n");
  for (const failure of failures) {
    console.error(`${failure.file}:${failure.line} [${failure.label}] ${failure.excerpt}`);
  }
  process.exit(1);
}

console.log(`Legacy-link validation passed across ${files.length} TexasDefined text files.`);
