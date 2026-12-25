import { existsSync } from 'node:fs';

import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

/** Articles, newest first. Drafts (no `published` date) come first, on the dev server only. */
export async function getArticles() {
    const articles = await getCollection(
        'articles',
        ({ data }) => import.meta.env.DEV || data.published !== undefined,
    );
    const time = (date?: Date) => date?.getTime() ?? Infinity;

    return articles.sort((a, b) => (time(b.data.published) > time(a.data.published) ? 1 : -1));
}

/**
 * The social image `pnpm og:article` made for the article. A published article must have one;
 * a draft gets the shared image until then.
 */
export function articleImage({ id, data }: CollectionEntry<'articles'>) {
    const src = `/og/articles/${id}.png`;

    if (existsSync(`./public${src}`)) return src;

    if (import.meta.env.PROD && data.published) {
        throw new Error(`No social image for "${id}". Run: pnpm og:article ${id}`);
    }

    return undefined;
}
