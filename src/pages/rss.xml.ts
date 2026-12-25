import rss from '@astrojs/rss';
import type { APIContext } from 'astro';

import { site } from '../config/site';
import { ui } from '../i18n/en';
import { getArticles } from '../lib/articles';

export async function GET(context: APIContext) {
    const articles = await getArticles();

    return rss({
        title: `${ui.articles.title} — ${site.name}`,
        description: ui.articles.description,
        site: context.site!,
        items: articles.map(({ id, data }) => ({
            title: data.title,
            description: data.summary,
            pubDate: data.published,
            link: `/articles/${id}/`,
        })),
        customData: '<language>en-us</language>',
    });
}
