const rawBase =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? "http://localhost:5000/api"
    : "https://ecommerce-bibin.onrender.com/api");

/**
 * Storefront backend API base URL.
 * - Uses `http://localhost:5000/api` during local Vite dev (`npm run dev`).
 * - Uses the live Render API (`https://ecommerce-bibin.onrender.com/api`) in Hostinger production builds (`npm run build`),
 *   unless overridden via `VITE_API_URL`.
 */
export const API_BASE = rawBase.replace(/\/+$/, "");
