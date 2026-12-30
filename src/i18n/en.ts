/**
 * Every user-facing string lives here, so a second language means a second
 * file, not a hunt through components.
 *
 * All copy here is approved; mark new strings TODO(copy) until they are.
 */
export const ui = {
    meta: {
        title: 'Aleksandr Pavliukov — Senior Backend Engineer',
        description:
            'Senior Backend Engineer. Backend systems, automation and AI features: lead generation, marketing integrations, LLM features in production.',
        ogImageAlt: 'Aleksandr Pavliukov, Senior Backend Engineer: Laravel, automation, AI',
    },
    nav: {
        label: 'Main',
        skip: 'Skip to content',
        projects: 'Projects',
        articles: 'Articles',
        contact: 'Contact',
    },
    hero: {
        photoAlt: 'Aleksandr Pavliukov',
        // Rendered with ' | ' between items; a line only breaks between items (except under 360 px).
        eyebrow: ['Senior Backend Engineer', 'Laravel', 'Automation', 'AI'],
        location: ['Serbia, CET', 'Remote'],
        lead: 'I build lead-generation systems, CRM and marketing integrations, and AI features in production, from vacancy setup to candidate evaluation. Ten years of PHP, seven of them on Laravel.',
    },
    services: {
        title: 'What I do',
        items: [
            {
                title: 'Backend & Laravel products',
                text: 'Laravel applications from schema to production: multi-tenant SaaS, REST APIs, queued jobs, Filament admin panels, and data migration off legacy systems.',
            },
            {
                title: 'Marketing & integrations',
                text: 'Lead flows from landing page to sales team: intake, validation, deduplication and delivery to the CRM, ad platforms’ conversion APIs and email, with retries when a service fails.',
            },
            {
                title: 'Automation & AI features',
                text: 'LLM features in production: vacancy setup, candidate evaluation, review drafts, AI-assisted configuration. n8n for the workflows around them. AI-first development with coding agents.',
            },
        ],
    },
    work: {
        title: 'Selected work',
        all: 'All projects',
        // Shown on a card whose project has an `offer`.
        offer: 'Also available as a Fiverr package',
    },
    stack: {
        title: 'Stack',
        // From the CV skills section, without soft skills.
        groups: [
            { title: 'Core', items: ['PHP', 'Laravel', 'REST APIs', 'Multi-tenancy'] },
            {
                title: 'Data & infra',
                items: [
                    'PostgreSQL',
                    'MySQL',
                    'MariaDB',
                    'Redis',
                    'RabbitMQ',
                    'Docker',
                    'Linux',
                    'Nginx',
                ],
            },
            {
                title: 'Frontend',
                items: [
                    'Livewire',
                    'Alpine.js',
                    'Tailwind CSS',
                    'Vue',
                    'Nuxt',
                    'TypeScript',
                    'Vite',
                ],
            },
            {
                title: 'Integrations',
                items: [
                    'Stripe',
                    'Twilio',
                    'Meta Marketing & Conversions API',
                    'TikTok Events API',
                    'SendGrid',
                    'Pipedrive',
                    'HubSpot',
                    'Telegram Bot API',
                    'Shopify apps',
                ],
            },
            {
                title: 'AI & automation',
                items: [
                    'OpenAI API',
                    'Anthropic API',
                    'Laravel AI SDK',
                    'TypeSafe Jev',
                    'Claude Code',
                    'OpenAI Codex',
                    'n8n',
                    'Make',
                ],
            },
            {
                title: 'Quality',
                items: ['PHPUnit', 'PHPStan', 'Pint', 'GitHub Actions', 'Sentry'],
            },
        ],
    },
    contact: {
        title: 'Contact',
        email: 'Email',
        linkedin: 'LinkedIn',
        github: 'GitHub',
        fiverr: 'Fiverr',
        newTab: 'opens in a new tab',
    },
    notFound: {
        title: 'Page not found',
        label: '404',
        text: 'This page does not exist or has moved.',
        home: 'Back to the home page',
    },
    projects: {
        title: 'Projects',
        seoTitle: 'Backend, Laravel & AI Projects — Aleksandr Pavliukov',
        description:
            'Case studies by a senior backend engineer: Laravel platforms, CRM and ad integrations, n8n automation, AI features in SaaS and legacy PHP migration.',
    },
    articles: {
        title: 'Articles',
        latest: 'Latest articles',
        all: 'All articles',
        description:
            'Articles by Aleksandr Pavliukov on backend development, automation and working with AI coding agents.',
        rss: 'RSS feed',
        pagination: 'Pages',
        page: 'page',
        newer: 'Newer',
        older: 'Older',
    },
    article: {
        draft: 'Draft, visible only on the dev server',
        copy: 'Copy',
        copied: 'Copied',
    },
    project: {
        role: 'Role',
        period: 'Period',
        stack: 'Stack',
        links: 'Links',
        zoom: 'Show the image in full size',
        close: 'Close',
        // A case with `living`.
        living: {
            text: 'The project keeps growing, and this page is updated with each larger release.',
            updated: 'Last updated',
            latest: 'What changed in the latest releases',
        },
        // The block at the end of a case with an `offer`. Package details and prices
        // stay on Fiverr, so this text does not need updating when they change.
        offer: {
            title: 'Want the same for your forms?',
            text: 'I set this pipeline up on your own n8n and connect it to your CRM. It is available on Fiverr as three packages, from a single form-to-CRM flow to the full pipeline.',
            order: 'See the packages on Fiverr',
            or: 'or',
            email: 'email me',
        },
    },
} as const;
