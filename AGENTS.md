# A personal developer site

Personal site of Aleksandr Pavliukov, Senior Backend Engineer. One-page portfolio plus a page per case study. Its job: give direct clients and recruiters a link that shows what I build and how to reach me.

## Stack and constraints

- Astro (latest), static output only, no SSR adapter.
- Deploy: Cloudflare Pages from GitHub, build `pnpm build`, output `dist`. Domain pavliukov.com (registered at Cloudflare). The Pages build image (v3) ships pnpm 10 by default; its docs list only `PNPM_VERSION` as a way to change it (no `packageManager` support documented, `pnpm-lock.yaml` version detection explicitly unsupported): set the `PNPM_VERSION` environment variable in the Pages project settings to the version pinned in `packageManager`, and update both together. Node comes from `.node-version`. See https://developers.cloudflare.com/pages/configuration/build-image/.
- Styling: Tailwind v4 via `@tailwindcss/vite` (config lives in `src/styles/global.css`, no JS config), `@tailwindcss/typography` for case study prose. Ship zero or near-zero client JS. No UI framework (React/Vue) unless a component truly needs it.
- Case studies live in a content collection `src/content/projects/*.md` (schema: title, summary, stack[], role, period, order, links?). Index page lists them sorted by `order`; `projects/[slug].astro` renders each.
- Language: English only for now. Keep i18n-ready (no hardcoded strings scattered across components) but do not build i18n.
- Target: Lighthouse 95+ on all four scores, valid semantic HTML, works without JS, good on mobile.
- SEO basics: per-page title/description, Open Graph image, `sitemap` integration, `robots.txt`, canonical URLs.
- No analytics cookies. If analytics, Cloudflare Web Analytics only (cookieless).

## Design direction

Clean, technical, calm. Lots of whitespace, one accent colour, good typography (one sans for text, one mono for small labels/stack tags). Light and dark mode via `prefers-color-scheme`. No stock photos, no skill progress bars, no logo walls.

## Page structure (index)

1. **Hero**: name, one-line positioning, two buttons: "Get in touch" and "Download CV" (`/cv.pdf`).
   Positioning draft: "Senior Backend Engineer. I build lead-generation systems, marketing integrations and AI features on Laravel."
2. **What I do**: three short blocks: Backend & Laravel products; Marketing tooling & integrations (lead flows, CRM, Conversions API); Automation & AI features (LLM features in production code, n8n).
3. **Selected work**: 4–5 case cards from the collection (title, one-line outcome, stack tags).
4. **Experience**: compact timeline of my two current roles. One line each.
5. **Stack**: plain grouped list, no ratings.
6. **Contact**: email, LinkedIn, GitHub (github.com/apavliukov), based in Serbia, remote, EU time zone.

## Case study format

Each case: Context → Problem → What I did → Result → Stack. 300–500 words. Facts only, no invented metrics. End clients stay anonymous unless I say otherwise. No proprietary code or real screenshots: use diagrams (simple SVG or Mermaid rendered at build time) instead.

Planned cases (content I will provide/approve, start with placeholders):

1. **Lead-generation platform** (client work, 2024–present): central order intake for telecom-reseller landing pages: REST intake, duplicate rules, delivery to Pipedrive, Meta Conversions API, SendGrid; queued jobs with retries, Filament admin with ad analytics. Built solo, live since Aug 2024, ~40k orders processed. Strongest case, put it first.
2. **AI features in SaaS products** (employer, 2025–2026): a hiring platform (AI vacancy setup, candidate evaluation where the decision stays with a human) and a review service; shared `laravel-ai-core` package on the Laravel AI SDK; model comparison per request type.
3. **AI config modes for a Shopify bundle app** (2026): one data schema, three ways to configure it: form, wizard, AI chat, switchable without losing progress. Approach reused later in the hiring platform.
4. **Legacy CRM → Laravel migration** (employer, 2024): analysed a 73-table framework-less PHP system, designed the new schema, wrote a generic migration/sync package (RabbitMQ events, per-entity mappings). Be honest that the project was paused for budget reasons; the case is about the approach.
5. **n8n lead pipeline demo** (own project, 2026): public repo github.com/apavliukov/n8n-lead-gen-demo. Link to it.

## Local development

- Node 24 (`.node-version`), pnpm pinned in `package.json` `packageManager`. Never use npm or yarn here.
- Vite comes with Astro: never add `vite` to `package.json`. Vite options go under `vite` in `astro.config.mjs`.
- Dependency build scripts are blocked by default: allow a package in `pnpm-workspace.yaml` `allowBuilds` only when it needs one.
- Commands: `pnpm dev` (http://localhost:4321), `pnpm build`, `pnpm preview`, `pnpm check` (type-check `.astro` files).
- Agents start the dev server in background mode: `pnpm astro dev --background`; manage it with `pnpm astro dev stop`, `pnpm astro dev status`, `pnpm astro dev logs`.
- Formatting: Prettier (`.prettierrc.json`) with the Astro and Tailwind plugins, indentation per `.editorconfig`. Run it on changed files only: `pnpm exec prettier --write <files>`.
- Git hooks (lefthook): pre-commit runs Prettier on staged files; commit-msg runs commitlint. Commit messages follow Conventional Commits.

## Astro documentation

Full documentation: https://docs.astro.build. Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)

## Workflow rules

- Make small commits with clear messages. Before adding a dependency, ask me.
- Run `pnpm build` and `pnpm check` and fix all warnings before saying something is done.
- Do not write final marketing copy on your own: use clearly marked placeholders (`TODO(copy):`) and I will fill or approve the text.
