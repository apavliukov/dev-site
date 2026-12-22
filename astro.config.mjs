// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
    site: 'https://pavliukov.com',
    integrations: [sitemap()],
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
    vite: {
        plugins: [tailwindcss()],
    },
});
