import { site } from '../config/site';
import { ui } from '../i18n/en';

export type ContactId = 'email' | 'linkedin' | 'github' | 'fiverr';

/** Umami counts clicks on a contact link by these attributes. */
export const contactEvent = (channel: ContactId, place: 'icons' | 'contact' | 'offer') => ({
    'data-umami-event': 'contact',
    'data-umami-event-channel': channel,
    'data-umami-event-place': place,
});

/** Contact channels in display order; `external` links open in a new tab. */
export const contacts: {
    id: ContactId;
    label: string;
    href: string;
    text: string;
    external: boolean;
}[] = [
    {
        id: 'email',
        label: ui.contact.email,
        href: `mailto:${site.email}`,
        text: site.email,
        external: false,
    },
    {
        id: 'linkedin',
        label: ui.contact.linkedin,
        href: site.linkedin,
        text: site.linkedin.replace('https://www.', ''),
        external: true,
    },
    {
        id: 'github',
        label: ui.contact.github,
        href: site.github,
        text: site.github.replace('https://', ''),
        external: true,
    },
    {
        id: 'fiverr',
        label: ui.contact.fiverr,
        href: site.fiverr,
        text: site.fiverr.replace('https://www.', ''),
        external: true,
    },
];
