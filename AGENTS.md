# A personal developer site

Personal site of Aleksandr Pavliukov, Senior Backend Engineer. A home page, a projects section with a page per case study, and an articles section. Its job: give direct clients and recruiters a link that shows what I build and how to reach me.

## Stack and constraints

- Astro (latest), static output only, no SSR adapter.
- Deploy: Cloudflare Workers with static assets (Workers Builds from GitHub; Cloudflare calls Pages legacy). `wrangler.jsonc` publishes `dist` with no Worker script and serves `404.html` with a 404 status for unknown paths; `public/_headers` applies as on Pages. Build command `pnpm build`, deploy command `pnpm dlx wrangler deploy`, preview command `pnpm dlx wrangler versions upload`; wrangler is not a project dependency. Domain pavliukov.com (registered at Cloudflare) is a custom domain of the Worker; www redirects to it with a 301 (Redirect Rule), and the workers.dev address and preview URLs are off (`wrangler.jsonc`). Cloudflare Web Analytics uses automatic setup: Cloudflare injects the beacon into HTML for browser requests, so the code has no snippet for it (Umami does have one, see below). Workers Builds runs pnpm through Corepack and takes its version from `packageManager`, Node from `.node-version`: no version variables needed. See https://developers.cloudflare.com/workers/ci-cd/builds/build-image/.
- Styling: Tailwind v4 via `@tailwindcss/vite` (config lives in `src/styles/global.css`, no JS config), `@tailwindcss/typography` for case study prose. Ship zero or near-zero client JS. No UI framework (React/Vue) unless a component truly needs it.
- Case studies live in a content collection `src/content/projects/*.md` (schema: title, seoTitle, summary, stack[], role, period, order, published, updated?, cover, coverDark?, coverAlt, screenshot?, ogImage?, demo?, living?, latestArticle?, links?, offer?). `/projects/` lists them all sorted by `order`, the index shows the first 4; `projects/[slug].astro` renders each.
- Articles live in `src/content/articles/*.md` (schema: title, seoTitle, summary, published?, updated?). Without `published` an article is a draft: only the dev server shows it. Until the first one is published, the build has no `/articles/` page, no header link to it and no block on the index. `/articles/` lists them newest first, 10 per page, with Newer/Older links and no page numbers. `/rss.xml` has articles only, with the summary instead of the full text. The page shows only the publication date: `updated` goes to JSON-LD and the sitemap, never to the visible page. When an update changes the substance (a bug is fixed in a newer version, the solution is different now), say so in the article text, with the date and version.
- Language: English only for now, American spelling (center, color, theater) in all copy. Keep i18n-ready (no hardcoded strings scattered across components) but do not build i18n.
- Target: Lighthouse 95+ on all four scores, valid semantic HTML, works without JS, good on mobile.
- SEO basics: per-page title/description (a case's `seoTitle` is its whole `<title>`, about 60 characters, no site name), JSON-LD (`Person` on the index, `Article` and `BreadcrumbList` on cases), `lastmod` in the sitemap from `updated` or `published` (change `updated` only when the content changes), Open Graph image (shared `public/og.png`; a case sets its own with `ogImage`: its title and cover diagram, made by `pnpm og:project <slug>` and committed, run again when either changes; the 3D city has a screenshot, `pnpm og:3d-city`; an article has its title on `public/og/articles/<slug>.png`, made by `pnpm og:article <slug>` and committed: the build fails if a published article has none, and a changed title needs a new run), `sitemap` integration, `robots.txt`, canonical URLs.
- Content Security Policy: `security.csp` in `astro.config.mjs`, a `<meta>` tag with script and style hashes. A new external script, frame or request target must be allowed there, or browsers block it on the live site; `pnpm dev` does not apply the policy, so check with `pnpm build` and `pnpm preview`. The other security headers are in `public/_headers`, HSTS in the Cloudflare dashboard.
- Dependabot: vulnerability alerts and security updates are on in the GitHub settings; `.github/dependabot.yml` adds version updates on the 1st and the 15th.
- No analytics cookies, no Google Tag Manager. Cloudflare Web Analytics for traffic, Umami Cloud for clicks: the script is in `BaseLayout.astro`, production build only, the website ID in `src/config/site.ts`. An event is a `data-umami-event` attribute on the element, `data-umami-event-*` for its details; so far `copy-code` on the Copy buttons (with the block's language) and `contact` on contact and Fiverr links (channel and place: `icons`, `contact`, `offer`), `outbound-link` on links in the text and the Links block, and `embed-interact` on the first click inside an embedded frame.

## Design direction

Clean, technical, calm. Lots of whitespace, one accent colour, good typography (one sans for text, one mono for small labels/stack tags). Light and dark mode via `prefers-color-scheme`. No stock photos, no skill progress bars, no logo walls.

## Header

Every page except the index has the same header (`Header.astro`): my photo on the left, linking home, Projects, Articles and Contact (`/#contact`) on the right, the current section in the accent color. The index has none: its hero has the photo and the contacts, its sections link to all projects and all articles. Not sticky, no burger menu. No footer. It replaces "back" links and visible breadcrumbs: the site has only two levels, so do not add them; `BreadcrumbList` stays in the JSON-LD.

Cases and articles end with the author block (`Author.astro`). Under the summary case pages show role and period as two plain lines, the cover opens in a lightbox, and there is no "next case" link. A live project (`demo`) has a button to it right under the summary, and a screenshot of its start screen, linking to it, in place of the cover. A case that follows a growing project (`living`) says so above the image, with the date of its last update and a link to the latest article on its changes (`latestArticle`).

## Page structure (index)

1. **Hero**: photo, name, positioning line, contact icons (email, LinkedIn, GitHub, Fiverr) under them with the location beside them as plain text, no icon ("Serbia, CET | Remote": an icon there would look like a fifth link), then one lead paragraph. No buttons: no "Get in touch", no CV download.
   Positioning: not Laravel only: backend, automation and AI development.
2. **What I do**: three short blocks: Backend & Laravel products; Marketing & integrations (lead flows, CRM, Conversions API); Automation & AI features (LLM features in production code, n8n).
3. **Selected work**: the first 4 case cards by `order` (cover, title, one-line outcome, stack tags) and a link to all projects. The first two span the full width with the cover beside the text, on the right and then on the left; the rest go two per row.
4. **Latest articles**: up to 3, date and title only, and a link to all articles.
5. **Stack**: plain grouped list, no ratings. Values come from my CV.
6. **Contact**: email, LinkedIn, GitHub (github.com/apavliukov), Fiverr (fiverr.com/alexpavliukov). No lead line and no location: the location is in the hero.

No experience timeline: LinkedIn covers it.

## Sources of facts

- My CV, `Aleksandr_Pavliukov_CV.pdf` in the repo root, is the source of facts for copy and the stack list. Read it, never commit or publish it (it is git-ignored), never copy its personal details beyond the contact data already on the site.
- `20221009_sq.jpg` in the root is the original photo (git-ignored); `src/assets/avatar.jpg` is the crop used on the site.

## Case study format

Each case: Context → Problem → What I did → Result → Stack. No length limit: a large project may take as much text, images and embedded maps as it needs. Facts only, no invented metrics. End clients stay anonymous unless I say otherwise, and the companies I worked for or through are not named anywhere on the site (my CV names them), and neither are their products: describe them by what they do (a hiring platform, a review service). A case is a showcase of what I built, not an audit: do not list weaknesses or missing parts of the code.

Every case has a cover (`cover` in the frontmatter), shown on its card and at the top of its page. No proprietary code or real screenshots of client work: client cases use a diagram in `src/assets/diagrams/` (hand-written SVG, 640×360, the site's colours, its own `prefers-color-scheme` styles). A real screenshot of my own public project goes in `screenshot` (light and dark), shown after the text with a caption; covers stay diagrams so the cards look like one set. The exception is the 3D city: its cover is a screenshot (noon and dusk), its diagram and other images sit inside the text.

A case with a ready-made package for sale sets `offer` to its Fiverr gig: the card gets a short note and the case page a quiet block at the end. Never copy package contents or prices to the site: they change on Fiverr.

Cases, in display order (`order`):

1. **AI-first development: a 3D city** (own project, December 2026): the center of Subotica as a walk in the browser, built with Codex and Claude Code; live at subotica.pavliukov.com, public repo github.com/apavliukov/subotica-3d-explorer, link to both. The case is about working with coding agents (context, model choice, evidence, checks, acceptance, measurement), not about 3D. I did not write or review the code by hand: I set the tasks, took the photos and accepted the result. No AI at runtime: never present it as an LLM product. Its glossary and ADRs were written afterwards, so do not say the agents worked from them.
   After each larger release of the walk (its `CHANGELOG.md`, tags `vX.Y.0`): bring the case up to the live version (numbers, captions, and its images retaken from the live site in the same framing) and write one article about what changed, with new images and an embedded map layer where it fits. Patches go into the next such article. The case stays the overview and links to these articles from its Result section; add the link and point `latestArticle` to the article when it is published, not before, or they lead to a 404. The start screen (`demo.screenshot`) is retaken too. Do not mention or link the autumn mode until the walk has a normal season switch.
2. **Lead-generation platform** (client work, 2024–present): central order intake for telecom-reseller landing pages: REST intake, duplicate rules, delivery to Pipedrive, Meta Conversions API, TikTok Events API, SendGrid; queued jobs with retries, Filament admin with ad analytics. Sole developer; the ad analytics were planned with the client's marketers (business side theirs, technical side mine), so never write "alone" or "solo". Live since Aug 2024, ~40k orders processed. Strongest client case.
3. **n8n lead pipeline** (own project, 2026): a port of the lead platform to n8n; public repo github.com/apavliukov/n8n-lead-gen-demo, link to it. Sold as a Fiverr gig (`offer`).
4. **AI features in SaaS products** (employer, 2025–2026): a hiring platform (AI vacancy setup, candidate evaluation where the decision stays with a human) and a review service; shared `laravel-ai-core` package on the Laravel AI SDK; model comparison per request type.
5. **AI config modes for a Shopify bundle app** (2026, client project): one data schema, three ways to configure it: form, wizard, AI chat, switchable without losing progress. I proposed the wizard first to fix the schema; the client wanted the chat. All three modes work end to end on the Anthropic API (Claude Opus). Do not claim a rollout to stores.
6. **Legacy CRM → Laravel migration** (employer, 2024–2025): the employer's own internal CRM (projects, tasks, invoices), a framework-less PHP 7.3 core with 73 tables. I designed the new schema and wrote the Laravel-side Composer package for migration and two-way sync (RabbitMQ, per-entity mappings, pivot tables, translations, files, old↔new ID map); a colleague wrote the module inside the old core, single sign-on and the infrastructure. 17 tables synced when the project stopped for budget reasons. Put the weight on the package and its architecture.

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
