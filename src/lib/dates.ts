/** `2026-12-25`, for the `datetime` attribute. */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** `December 25, 2026` */
export const longDate = (date: Date) =>
    date.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
