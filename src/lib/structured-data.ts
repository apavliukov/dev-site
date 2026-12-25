import type { CollectionEntry } from 'astro:content';

import { site } from '../config/site';
import { ui } from '../i18n/en';

/** One identity for the person on the home page and the author of every case. */
export function personRef(base: URL) {
    const url = new URL('/', base).href;

    return { '@type': 'Person', '@id': `${url}#person`, name: site.name, url };
}

/** Structured data of a case page. */
export function projectGraph({ id, data }: CollectionEntry<'projects'>, base: URL) {
    return pageGraph(
        '/projects/',
        ui.projects.title,
        id,
        { ...data, image: data.ogImage?.src },
        base,
    );
}

/** Structured data of an article page. */
export function articleGraph(
    { id, data }: CollectionEntry<'articles'>,
    image: string | undefined,
    base: URL,
) {
    return pageGraph('/articles/', ui.articles.title, id, { ...data, image }, base);
}

interface Page {
    title: string;
    summary: string;
    image?: string;
    published?: Date;
    updated?: Date;
}

/** The article and its place: home page, section, article. */
function pageGraph(section: string, sectionName: string, id: string, data: Page, base: URL) {
    const author = personRef(base);
    const sectionUrl = new URL(section, base).href;
    const url = `${sectionUrl}${id}/`;

    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Article',
                '@id': `${url}#article`,
                headline: data.title,
                description: data.summary,
                image: new URL(data.image ?? '/og.png', base).href,
                // Google wants a time and a zone, so dates go out as midnight UTC.
                datePublished: data.published?.toISOString(),
                dateModified: (data.updated ?? data.published)?.toISOString(),
                inLanguage: 'en',
                mainEntityOfPage: url,
                author,
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: site.name, item: author.url },
                    { '@type': 'ListItem', position: 2, name: sectionName, item: sectionUrl },
                    { '@type': 'ListItem', position: 3, name: data.title, item: url },
                ],
            },
        ],
    };
}
