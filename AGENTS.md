<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Project-Specific Agent Constitution — Portofolio Muchamad Yazid Ardani

Every AI coding agent working in this repository MUST read **`BLUEPRINT.md`** and strictly obey the rules below. Do **not** modify or delete the `<!-- BEGIN:nextjs-agent-* -->` managed blocks above.

## 1. Non-Negotiable Safety & Anti-Regression Rules

1. **Zero Regression on Approved Work:** NEVER delete, simplify, rewrite from scratch, or remove existing routes (`/`, `/about`, `/projects`, `/resume`, `/contact`, `not-found`), verified projects (15), trainings (16), certificates & PDFs (27), bilingual ID/EN support, theme/accent switchers, interactive modals, contact workflows, or approved animations (including the left-focused radiant moonlit Hero backdrop `public/assets/hero-radiant-night-left.webp`, GPU mist/camera drift, continuous `#hero-canvas` petals/stars/fireflies, GPU specular shimmer, RobotScene, Hanging ID Card, and any additional animations requested by the owner) unless explicitly instructed by the owner. Adding a new animation MUST preserve all existing animations intact.
2. **Verify All References Before Deleting:** Before deleting any file, export, CSS rule, `i18n.ts` key, or `public/assets/` media file, search for **both literal and dynamic references** (e.g., template literals like `` `abt_val${i + 1}_title` ``). Never delete speculatively.
3. **Never Weaken Checks:** Never disable TypeScript strict mode, suppress failing checks, or weaken `scripts/lint-audit.mjs` just to make a build appear green.

## 2. Mandatory 2-Stage Execution Protocol

- **STAGE 1 — READ-ONLY DISCOVERY & AUDIT:**
  - Inspect folder structure, data schema (`src/data/profile.ts`, `src/data/i18n.ts`, `src/types/portfolio.ts`), routes (`src/app/`), assets (`public/assets/`), SEO metadata, performance lifecycles, and security headers (`next.config.ts`) before editing.
  - When asked to run an audit (`AUDIT_*`), execute `npm run typecheck`, `npm run lint`, and `npm run build`, then report findings classified by severity (`CRITICAL` / `HIGH` / `MEDIUM` / `LOW`) with exact file paths, line numbers, impact, and minimal remediation plan. If `AUDIT_ONLY`, stop and await user approval.
- **STAGE 2 — SURGICAL FIX & RE-VERIFY:**
  - Apply minimal, modular diffs. Ensure components consume structured data from `src/data/` and gracefully handle loading, empty (e.g., empty project search), and error/fallback states without leaking stack traces, server paths, or secrets.
  - Re-run all 4 Verification Gates (Section 6) and inspect `git diff --stat`.

## 3. Content Honesty & Editorial UI Standards

- **100% Real Data Only:** Never invent fake testimonials, bogus client logos, arbitrary skill percentage bars (`HTML 98%`), inflated metrics, or *Lorem Ipsum*.
- **Single Source of Content:** Keep 100% of portfolio content in `src/data/profile.ts` and UI translations in `src/data/i18n.ts`.
- **Editorial Tone (`Crafted Signature Editorial`):** Keep copy human, factual, confident, and grounded in concrete case-study outcomes (problem solved, architecture/tools used, and verifiable links/certificates).

## 4. Motion, Accessibility (WCAG 2.1 AA), SEO & Security Rules

- **Lifecycle Safety:**
  - Any continuous `requestAnimationFrame` or interval animation MUST remain smooth and uninterrupted while visible (NEVER pause visible Hero/ambient animations during scroll), read the **latest** `IntersectionObserver` entry (`entries[entries.length - 1]`) with a generous `rootMargin` (e.g. `120px-320px`) + viewport rect safety check so fast up-and-down scrolling never freezes animations, pause only when genuinely off-screen or when `document.hidden` is true, and clean up on unmount.
  - Card tilt effects must use centralized event delegation (`src/components/ClientEffects.tsx`), never per-card duplicate listeners.
  - If adding `GSAP` + `ScrollTrigger` + `Lenis`: initialize a single `Lenis` instance, remove the **exact same** ticker callback reference (`gsap.ticker.remove(update)`) + `lenis.destroy()` on unmount, wrap animations in `gsap.context(..., ref)` with `ctx.revert()`, add `clearProps: "transform"` on cards, put full-sentence `aria-label` on split-text parents, and keep `data-lenis-prevent` on internal scroll containers (`#mobile-menu`, `#project-modal`, `#global-image-modal`).
  - Always respect `prefers-reduced-motion: reduce`.
- **Accessibility & Responsiveness:**
  - Maintain `<a href="#main-content" className="skip-to-content">`, `<main id="main-content">`, **exactly one semantic `<h1>` per page**, `Escape` key dismissal on all drawers/modals, `>= 44px` mobile touch targets, and zero horizontal overflow from `360px` to `1440px+`.
- **SEO & Security:**
  - Every public route must define accurate metadata, `alternates.canonical`, and OpenGraph tags; keep `src/app/robots.ts`, `src/app/sitemap.ts`, and escaped JSON-LD (`<` escaped as `\u003c`) up to date.
  - Never use `eval` or pass untrusted data into `dangerouslySetInnerHTML`.
  - Every `target="_blank"` link MUST include `rel="noopener noreferrer"` and use safe protocols (`https://`, `mailto:`, `tel:`, or `/assets/...`).
  - Contact forms must preserve input validation, header-injection sanitization, anti-bot honeypot, rate-limit cooldown, and in-flight submit locking, and must never expose private API/SMTP secrets on the client.
  - Keep HTTP Security Headers active in `next.config.ts`.

## 5. Environment & Asset Conventions

- **Case-Sensitive Asset Paths:** Vercel deploys on Linux (case-sensitive filesystem). Every `/assets/...` path in `src/` must match the exact filename casing in `public/assets/`.
- **Windows PowerShell Compatibility:** If PowerShell `ExecutionPolicy` blocks `npm.ps1`, invoke `npm.cmd` / `npx.cmd`.

## 6. Mandatory Verification Gates (Run Before Finalizing Any Code Task)

1. `npm run typecheck` (`tsc --noEmit` — 0 errors)
2. `npm run lint` (`node scripts/lint-audit.mjs` — 0 errors across unused locals, asset case matching, link security, and semantic landmarks)
3. `npm run build` (`next build` — 0 errors across all static routes, `/robots.txt`, and `/sitemap.xml`)
4. Verify zero broken internal routes/assets and inspect `git status` & `git diff --stat`.
