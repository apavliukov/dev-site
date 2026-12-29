// @ts-check
import { readFileSync } from 'node:fs';

import { defineConfig, fontProviders } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Last content change of a case or an article, from its frontmatter: the config cannot read the
 * content collection. Undefined for other pages, such as `/articles/2/`: no date is better than the build date.
 * @param {string} url
 */
function lastmod(url) {
    const slug = new URL(url).pathname.match(/^\/((?:projects|articles)\/(?!\d+\/)[^/]+)\/$/)?.[1];

    if (!slug) return undefined;

    const file = new URL(`./src/content/${slug}.md`, import.meta.url);
    const frontmatter = readFileSync(file, 'utf8').split('---')[1];
    const date = (/** @type {string} */ key) =>
        frontmatter.match(new RegExp(`^${key}: (\\d{4}-\\d{2}-\\d{2})$`, 'm'))?.[1];

    return date('updated') ?? date('published');
}

// https://astro.build/config
export default defineConfig({
    site: 'https://pavliukov.com',
    integrations: [sitemap({ serialize: (item) => ({ ...item, lastmod: lastmod(item.url) }) })],
    // Content Security Policy, a <meta> tag on every page: Astro adds the hashes of the inline scripts
    // and styles. Not applied by `pnpm dev`: check changes with `pnpm build` and `pnpm preview`.
    // Framing is not covered (a <meta> policy cannot do it): X-Frame-Options in public/_headers is.
    security: {
        csp: {
            directives: [
                "default-src 'self'",
                "img-src 'self' data:",
                // Umami, then the Cloudflare beacon (it normally reports to /cdn-cgi/rum on this domain).
                "connect-src 'self' https://gateway.umami.is https://cloudflareinsights.com",
                'frame-src https://subotica.pavliukov.com',
                "object-src 'none'",
                "base-uri 'none'",
                "form-action 'none'",
            ],
            scriptDirective: {
                resources: [
                    "'self'",
                    'https://cloud.umami.is',
                    // Cloudflare injects this one, it is not in the code.
                    'https://static.cloudflareinsights.com',
                ],
            },
            styleDirective: {
                // Shiki colours code with style attributes; a hash cannot allow those. Astro warns about
                // Shiki with a CSP on every build, whatever the policy: this line is what makes it work.
                resources: [
                    { resource: "'self'", kind: 'element' },
                    { resource: "'unsafe-inline'", kind: 'attribute' },
                ],
            },
        },
    },
    // Images in case study text get a srcset, so phones do not load the desktop size.
    image: { layout: 'constrained' },
    fonts: [
        {
            name: 'Inter',
            cssVariable: '--font-inter',
            provider: fontProviders.fontsource(),
            weights: [400, 600],
            styles: ['normal'],
            subsets: ['latin', 'latin-ext'],
            fallbacks: ['sans-serif'],
        },
        {
            name: 'JetBrains Mono',
            cssVariable: '--font-jetbrains-mono',
            provider: fontProviders.fontsource(),
            weights: [400],
            styles: ['normal'],
            subsets: ['latin'],
            fallbacks: ['monospace'],
        },
    ],
    markdown: {
        // The dark colours are switched on in global.css.
        shikiConfig: {
            themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
        },
    },
    vite: {
        plugins: [tailwindcss()],
    },
});
