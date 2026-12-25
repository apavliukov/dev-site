import { getCollection } from 'astro:content';

/** Articles, newest first. Drafts (no `published` date) come first, on the dev server only. */
export async function getArticles() {
    const articles = await getCollection(
        'articles',
        ({ data }) => import.meta.env.DEV || data.published !== undefined,
    );
    const time = (date?: Date) => date?.getTime() ?? Infinity;

    return articles.sort((a, b) => (time(b.data.published) > time(a.data.published) ? 1 : -1));
}
