import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
    loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            /** The whole `<title>` tag, worded for search; the page heading stays `title`. */
            seoTitle: z.string(),
            /** One-line outcome, shown on the card and under the case title. */
            summary: z.string(),
            stack: z.array(z.string()),
            role: z.string(),
            period: z.string(),
            order: z.number(),
            /** Publication date, for structured data and the sitemap. */
            published: z.coerce.date(),
            /** Date of the last change to the content itself, not to tags, order or layout. */
            updated: z.coerce.date().optional(),
            /**
             * Card image, also shown on the case page. An SVG diagram carries its own
             * dark-mode styles; a raster image needs `coverDark` for the dark theme.
             */
            cover: image(),
            coverDark: image().optional(),
            coverAlt: z.string(),
            /** An optional real screenshot, shown after the text with a caption. */
            screenshot: z
                .object({
                    src: image(),
                    dark: image().optional(),
                    alt: z.string(),
                    caption: z.string(),
                })
                .optional(),
            /**
             * A live project: a button under the summary, and a screenshot linking to it in place
             * of the cover at the top of the page. The card keeps the cover.
             */
            demo: z
                .object({
                    label: z.string(),
                    href: z.url(),
                    screenshot: image(),
                    screenshotDark: image().optional(),
                    alt: z.string(),
                })
                .optional(),
            /** The project keeps growing: the page says it is updated, with the last date. */
            living: z.boolean().default(false),
            /** With `living`: the latest published article on the project's changes. */
            latestArticle: reference('articles').optional(),
            /** Own social image, 1200×630 in `public/`; the shared one by default. */
            ogImage: z.object({ src: z.string().startsWith('/'), alt: z.string() }).optional(),
            links: z.array(z.object({ label: z.string(), href: z.url() })).optional(),
            /** A ready-made package of this work for sale, e.g. a Fiverr gig. */
            offer: z.url().optional(),
        }),
});

const articles = defineCollection({
    loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
    schema: z.object({
        title: z.string(),
        /** The whole `<title>` tag, worded for search; the page heading stays `title`. */
        seoTitle: z.string(),
        /** Shown under the title and used as the meta description. */
        summary: z.string(),
        /** Publication date. An article without one is a draft: only the dev server shows it. */
        published: z.coerce.date().optional(),
        /** Date of the last change to the content itself. */
        updated: z.coerce.date().optional(),
    }),
});

export const collections = { projects, articles };
