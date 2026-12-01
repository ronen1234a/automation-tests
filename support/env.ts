/**
 * Public, non-secret configuration. Each value can be overridden from the environment,
 * e.g. `BASE_URL=https://staging.example.com npm test`.
 * Secrets never go here: read them from process.env at the point of use.
 */
export const env = {
  baseUrl: process.env.BASE_URL ?? "https://qaautomationresume.com",
  practicePath: process.env.PRACTICE_PATH ?? "/automation-practice.html",
  apiBaseUrl: process.env.API_BASE_URL ?? "https://jsonplaceholder.typicode.com",
} as const;
