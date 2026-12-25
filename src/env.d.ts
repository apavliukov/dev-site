interface Window {
    /** Missing on the dev server and when a blocker stops the script. */
    umami?: { track(event: string, data?: Record<string, string>): void };
}
