const rawBase = import.meta.env.VITE_API_URL || "/api";

/**
 * Base API path for all storefront requests.
 * Defaults to same-origin `/api` (proxied to Render in `vite.config.js` locally and `vercel.json` on Vercel)
 * so HttpOnly customer session cookies remain first-party across environments.
 */
export const API_BASE = rawBase.replace(/\/+$/, "");
