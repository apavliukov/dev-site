/**
 * Draws the social image of an article: `pnpm og:article <slug>`. Takes the title from the
 * frontmatter, so run it again when the title changes. Needs Google Chrome and the fonts that
 * `pnpm build` leaves in `.astro/fonts`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** @param {string} message @returns {never} */
function fail(message) {
    console.error(message);
    process.exit(1);
}

const slug = process.argv[2];

if (!slug || !/^[\w-]+$/.test(slug)) fail('Usage: pnpm og:article <slug>');

const article = new URL(`../src/content/articles/${slug}.md`, import.meta.url);

if (!existsSync(article)) fail(`No such article: src/content/articles/${slug}.md`);

const raw = readFileSync(article, 'utf8')
    .split(/^---$/m)[1]
    ?.match(/^title: *(.+?) *$/m)?.[1];

if (!raw) fail('The article has no single-line `title`.');

// YAML quoting: '' is a quote inside single quotes; double quotes follow JSON closely enough.
const title = raw.startsWith("'")
    ? raw.slice(1, -1).replaceAll("''", "'")
    : raw.startsWith('"')
      ? JSON.parse(raw)
      : raw;

const template = new URL('og-article.html', import.meta.url);

for (const [, font] of readFileSync(template, 'utf8').matchAll(/url\('([^']+)'\)/g)) {
    if (!existsSync(new URL(font, template))) {
        fail(`Font not found: ${font}\nRun \`pnpm build\`; if it stays, update the font names.`);
    }
}

template.searchParams.set('title', title);

const output = fileURLToPath(new URL(`../public/og/articles/${slug}.png`, import.meta.url));

mkdirSync(new URL('../public/og/articles/', import.meta.url), { recursive: true });
rmSync(output, { force: true });

const { error, stderr } = spawnSync(
    'google-chrome',
    [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--window-size=1200,630',
        '--virtual-time-budget=2000',
        `--screenshot=${output}`,
        template.href,
    ],
    { encoding: 'utf8', timeout: 30_000 },
);

if (error || !existsSync(output)) fail(`Chrome made no image.\n${error ?? stderr}`);

console.log(`public/og/articles/${slug}.png: ${title}`);
