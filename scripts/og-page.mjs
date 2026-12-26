/**
 * Draws the social image of an article or a case: `pnpm og:article <slug>`, `pnpm og:project
 * <slug>`. Takes the title, and the cover diagram of a case, from the frontmatter, so run it
 * again when they change. Needs Google Chrome and the fonts that `pnpm build` leaves in
 * `.astro/fonts`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** @param {string} message @returns {never} */
function fail(message) {
    console.error(message);
    process.exit(1);
}

const [kind, slug] = process.argv.slice(2);

if ((kind !== 'article' && kind !== 'project') || !slug || !/^[\w-]+$/.test(slug)) {
    fail('Usage: pnpm og:article <slug> or pnpm og:project <slug>');
}

const source = `src/content/${kind}s/${slug}.md`;
const page = new URL(`../${source}`, import.meta.url);

if (!existsSync(page)) fail(`No such ${kind}: ${source}`);

const frontmatter = readFileSync(page, 'utf8').split(/^---$/m)[1];
const raw = frontmatter?.match(/^title: *(.+?) *$/m)?.[1];

if (!raw) fail(`${source} has no single-line \`title\`.`);

// YAML quoting: '' is a quote inside single quotes; double quotes follow JSON closely enough.
const title = raw.startsWith("'")
    ? raw.slice(1, -1).replaceAll("''", "'")
    : raw.startsWith('"')
      ? JSON.parse(raw)
      : raw;

const template = new URL(`og-${kind}.html`, import.meta.url);

for (const [, font] of readFileSync(template, 'utf8').matchAll(/url\('([^']+)'\)/g)) {
    if (!existsSync(new URL(font, template))) {
        fail(`Font not found: ${font}\nRun \`pnpm build\`; if it stays, update the font names.`);
    }
}

template.searchParams.set('title', title);

if (kind === 'project') {
    const cover = frontmatter.match(/^cover: *(\S+\.svg) *$/m)?.[1];

    if (!cover) fail(`The cover of ${source} is not an SVG diagram.`);
    if (!existsSync(new URL(cover, page))) fail(`Cover not found: ${cover}`);

    template.searchParams.set('cover', new URL(cover, page).href);
}

const image = `public/og/${kind === 'article' ? 'articles/' : ''}${slug}.png`;
const output = fileURLToPath(new URL(`../${image}`, import.meta.url));

mkdirSync(new URL('.', new URL(`../${image}`, import.meta.url)), { recursive: true });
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

console.log(`${image}: ${title}`);
