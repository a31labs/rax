/** The site root, with a trailing slash (DOCS_BASE at build time). Its own module so pages can import it without a cycle through the registry. */
export const BASE = import.meta.env.BASE_URL;
