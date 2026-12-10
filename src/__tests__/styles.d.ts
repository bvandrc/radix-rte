// Lets a test import a stylesheet for Vite to load into its page: the editor's
// own, so a case can check what the content styles draw, or the `dev-shared/` one,
// compiled with Tailwind, to check the editor inside a host's styled parts.
declare module '@/styles.css'
declare module '@dev-shared/styles.css'
