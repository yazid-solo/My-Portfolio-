#!/usr/bin/env node
/**
 * scripts/lint-audit.mjs
 * Deterministic, zero-dependency architectural, security, asset, & a11y lint gate.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const PUBLIC = path.join(ROOT, "public");
const require = createRequire(import.meta.url);

const errors = [];

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

// 1. Strict TypeScript check including unused locals & parameters (ignoring auto-generated .next/ types)
const tscBin = path.join(ROOT, "node_modules", "typescript", "bin", "tsc");
const tscRes = spawnSync(
  process.execPath,
  [tscBin, "--noEmit", "--pretty", "false", "--noUnusedLocals", "--noUnusedParameters"],
  { cwd: ROOT, encoding: "utf8" }
);
if (tscRes.status !== 0) {
  const rawOut = `${tscRes.stdout || ""}\n${tscRes.stderr || ""}`;
  const projectLines = rawOut
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith(".next/") && !l.startsWith(".next\\"));
  if (projectLines.length > 0) {
    errors.push(`TypeScript strict/unused check failed:\n${projectLines.join("\n")}`);
  }
}

// 2. Verify Next.js 16 AGENTS.md managed markers remain intact
try {
  const genAgents = require(path.join(
    ROOT,
    "node_modules",
    "next",
    "dist",
    "server",
    "lib",
    "generate-agent-files.js"
  ));
  if (!genAgents.hasCurrentAgentRules(ROOT)) {
    errors.push("AGENTS.md is missing or has modified the managed <!-- BEGIN:nextjs-agent-rules --> block.");
  }
  if (!genAgents.hasCurrentAgentUpgrade(ROOT)) {
    errors.push("AGENTS.md is missing or has modified the managed <!-- BEGIN:nextjs-agent-upgrade --> block.");
  }
} catch (err) {
  errors.push(`Could not verify AGENTS.md Next.js blocks: ${err.message}`);
}

const srcFiles = walk(SRC).filter((f) => /\.(ts|tsx|css)$/.test(f));
const tsFiles = srcFiles.filter((f) => /\.(ts|tsx)$/.test(f));

// 3. No console.log / eval / new Function / explicit any / @ts-ignore / TODO in src/
for (const file of tsFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (/\b(TODO|FIXME)\b/.test(line) && (trimmed.startsWith("//") || trimmed.startsWith("*"))) {
      errors.push(`${rel}:${idx + 1}: Unresolved TODO/FIXME comment found`);
    }
    if (/@ts-(ignore|expect-error|nocheck)/.test(line)) {
      errors.push(`${rel}:${idx + 1}: Forbidden TypeScript suppression directive found`);
    }
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;
    if (/\bconsole\.log\s*\(/.test(line)) {
      errors.push(`${rel}:${idx + 1}: Forbidden console.log found`);
    }
    if (/\beval\s*\(/.test(line) || /\bnew\s+Function\s*\(/.test(line)) {
      errors.push(`${rel}:${idx + 1}: Forbidden eval/new Function found`);
    }
    if (/:\s*any\b|\bas\s+any\b/.test(line)) {
      errors.push(`${rel}:${idx + 1}: Explicit 'any' type found`);
    }
  });
}

// 4. External links with target="_blank" must include rel="noopener noreferrer"
for (const file of tsFiles) {
  if (!file.endsWith(".tsx")) continue;
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (line.includes('target="_blank"')) {
      const windowChunk = lines
        .slice(Math.max(0, idx - 3), Math.min(lines.length, idx + 6))
        .join(" ");
      if (!windowChunk.includes("noopener") || !windowChunk.includes("noreferrer")) {
        errors.push(`${rel}:${idx + 1}: target="_blank" missing rel="noopener noreferrer"`);
      }
    }
  });
}

// 5. Case-sensitive verification for every /assets/... reference in src/
function verifyExactCaseAsset(assetUrl) {
  const raw = decodeURIComponent(assetUrl.split("?")[0].split("#")[0]);
  const isDirPrefix = raw.endsWith("/");
  const clean = raw.replace(/^\/+|\/+$/g, "");
  const parts = clean.split("/").filter(Boolean);
  let curr = PUBLIC;
  for (const part of parts) {
    if (!fs.existsSync(curr)) return `Directory missing: ${curr}`;
    const entries = fs.readdirSync(curr);
    if (!entries.includes(part)) {
      const ci = entries.find((e) => e.toLowerCase() === part.toLowerCase());
      return ci
        ? `Case mismatch: expected "${part}", actual "${ci}"`
        : `Missing file/folder: "${part}"`;
    }
    curr = path.join(curr, part);
  }
  const st = fs.statSync(curr);
  if (isDirPrefix) {
    if (!st.isDirectory()) return `Expected directory: ${curr}`;
    return null;
  }
  if (!st.isFile() || st.size === 0) return `Empty or non-file asset: ${curr}`;
  return null;
}

const assetRx = /["'`](\/assets\/[^"'`$]+?)["'`]/g;
let assetCount = 0;
for (const file of srcFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const content = fs.readFileSync(file, "utf8");
  let m;
  while ((m = assetRx.exec(content)) !== null) {
    assetCount++;
    const err = verifyExactCaseAsset(m[1]);
    if (err) errors.push(`${rel} -> ${m[1]}: ${err}`);
    if (/\.(png|jpe?g|webp|avif)$/i.test(m[1]) && /[&#%?]/.test(m[1])) {
      errors.push(`${rel} -> ${m[1]}: Special URL character (&, #, %, ?) breaks Next.js Image optimizer`);
    }
  }
}

// 6. Semantic landmarks (<main id="main-content"> & <h1>) across all public route components
const routeEntryTargets = [
  { route: "/", files: ["src/app/page.tsx", "src/components/home/HeroSection.tsx"] },
  { route: "/about", files: ["src/components/about/AboutClient.tsx"] },
  { route: "/projects", files: ["src/components/projects/ProjectsClient.tsx"] },
  { route: "/projects/[slug]", files: ["src/components/projects/ProjectDetailClient.tsx"] },
  { route: "/resume", files: ["src/components/resume/ResumeClient.tsx"] },
  { route: "/contact", files: ["src/components/contact/ContactClient.tsx"] },
  { route: "/_not-found", files: ["src/app/not-found.tsx"] },
];

for (const rt of routeEntryTargets) {
  const combined = rt.files.map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  if (!/<main[^>]*id=["']main-content["']/.test(combined)) {
    errors.push(`Route ${rt.route}: missing <main id="main-content"> landmark`);
  }
  const h1Matches = combined.match(/<h1[\s>]/g) || [];
  if (h1Matches.length !== 1) {
    errors.push(`Route ${rt.route}: expected exactly 1 <h1>, found ${h1Matches.length}`);
  }
}

// 7. Smooth Scroll & GPU Performance Invariants
const globalsCss = fs.readFileSync(path.join(SRC, "app", "globals.css"), "utf8");
const activeCssLines = globalsCss
  .split(/\r?\n/)
  .filter((l) => !l.trim().startsWith("/*") && !l.trim().startsWith("*"));
if (activeCssLines.some((l) => /scroll-behavior\s*:\s*smooth/i.test(l))) {
  errors.push("globals.css contains scroll-behavior: smooth which conflicts with Lenis.");
}
if (activeCssLines.some((l) => /backdrop-filter\s*:\s*blur\(/i.test(l))) {
  errors.push("globals.css contains backdrop-filter: blur(...) which causes GPU scroll jank.");
}
// Verify zero non-GPU animated properties inside @keyframes
const nonGpuKeyframeProp = /^\s*(width|height|top|left|right|bottom|margin|padding|background-position|box-shadow|filter)\s*:/i;
let inKf = false;
let kfDepth = 0;
let kfName = "";
globalsCss.split(/\r?\n/).forEach((line, idx) => {
  const km = line.match(/@keyframes\s+([a-zA-Z0-9_-]+)/);
  if (km) {
    inKf = true;
    kfName = km[1];
    kfDepth = 0;
  }
  if (inKf) {
    for (const ch of line) {
      if (ch === "{") kfDepth++;
      if (ch === "}") kfDepth--;
    }
    if (nonGpuKeyframeProp.test(line)) {
      errors.push(`globals.css:${idx + 1}: Non-GPU property inside @keyframes ${kfName}: ${line.trim()}`);
    }
    if (kfDepth === 0 && line.includes("}")) inKf = false;
  }
});
for (const file of tsFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const txt = fs.readFileSync(file, "utf8");
  if (/behavior\s*:\s*["']smooth["']/.test(txt)) {
    errors.push(`${rel}: Native { behavior: "smooth" } detected; route through Lenis instead.`);
  }
  if (/backdropFilter\s*:\s*["'][^"']*blur\(/i.test(txt)) {
    errors.push(`${rel}: Inline backdropFilter blur detected; use crisp translucent surfaces instead.`);
  }
  if (/\b(blur-2xl|blur-3xl|backdrop-blur(?:-[a-z0-9]+)?)\b/.test(txt)) {
    errors.push(`${rel}: Heavy Tailwind blur/backdrop-blur utility detected.`);
  }
}

// 8. Security Headers, Caching, Error Boundaries & Subpage OpenGraph Invariants
const nextCfgTxt = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
for (const requiredToken of [
  "poweredByHeader: false",
  "Content-Security-Policy",
  "Strict-Transport-Security",
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Cache-Control",
]) {
  if (!nextCfgTxt.includes(requiredToken)) {
    errors.push(`next.config.ts missing required security/caching config: ${requiredToken}`);
  }
}
for (const errFile of ["src/app/error.tsx", "src/app/global-error.tsx"]) {
  const fullErr = path.join(ROOT, errFile);
  if (!fs.existsSync(fullErr)) {
    errors.push(`Missing required production error boundary: ${errFile}`);
  } else {
    const errTxt = fs.readFileSync(fullErr, "utf8");
    if (/\berror\.(stack|message)\b/.test(errTxt)) {
      errors.push(`${errFile}: Must never leak error.stack or error.message to client UI`);
    }
  }
}
for (const subPage of [
  "src/app/about/page.tsx",
  "src/app/projects/page.tsx",
  "src/app/resume/page.tsx",
  "src/app/contact/page.tsx",
]) {
  const subTxt = fs.readFileSync(path.join(ROOT, subPage), "utf8");
  if (!subTxt.includes("images:")) {
    errors.push(`${subPage} missing openGraph.images metadata`);
  }
}

// 8b. Anti-Hallucination Guards: valid i18n keys for all literal d("...") calls & no deprecated Next.js 16 <Image priority />
const i18nContent = fs.readFileSync(path.join(SRC, "data", "i18n.ts"), "utf8");
const validI18nKeys = new Set([...i18nContent.matchAll(/^\s*"([a-zA-Z0-9_]+)":\s*\{/gm)].map((m) => m[1]));
for (const file of tsFiles) {
  if (file.endsWith("i18n.ts")) continue;
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const txt = fs.readFileSync(file, "utf8");
  const lines = txt.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const m of line.matchAll(/\bd\(\s*["']([a-zA-Z0-9_]+)["']/g)) {
      if (!validI18nKeys.has(m[1])) {
        errors.push(`${rel}:${idx + 1}: Missing/hallucinated i18n key "${m[1]}" not found in src/data/i18n.ts`);
      }
    }
  });
  for (const tag of txt.match(/<Image[\s\S]*?\/>/g) || []) {
    if (/\bpriority\b/.test(tag)) {
      errors.push(`${rel}: Deprecated Next.js 16 <Image priority /> prop detected (use preload + fetchPriority="high")`);
    }
  }
}

// 9. Ensure no .env* file exists unignored in root
for (const entry of fs.readdirSync(ROOT)) {
  if (entry === ".env" || (entry.startsWith(".env.") && entry !== ".env.example")) {
    const gitChk = spawnSync("git", ["ls-files", "--error-unmatch", entry], {
      cwd: ROOT,
      encoding: "utf8",
    });
    if (gitChk.status === 0) {
      errors.push(`Tracked secret environment file detected in Git: ${entry}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`\n[LINT AUDIT FAILED] ${errors.length} issue(s) detected:`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

console.log(
  `✓ Lint audit passed: TypeScript strict+unused clean, AGENTS.md valid, ${assetCount} asset refs verified (case-sensitive), external links safe, and all ${routeEntryTargets.length} route landmarks/<h1> verified.`
);
