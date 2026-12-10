import { getCollection } from 'astro:content';

/** All case studies in display order. */
export async function getProjects() {
    const projects = await getCollection('projects');

    return projects.sort((a, b) => a.data.order - b.data.order);
}
