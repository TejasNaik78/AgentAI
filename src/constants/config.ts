const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

// Local Vite requests must stay same-origin so the dev proxy works on any
// available port (5173, 5174, 5175, etc.) without relying on backend CORS.
export const API_BASE_URL = (
  import.meta.env.DEV ? "/api" : configuredApiBaseUrl || "/api"
).replace(/\/+$/, "");
