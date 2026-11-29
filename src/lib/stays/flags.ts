/**
 * Stays still use sample data (they are not stored in the database yet), so their panel
 * screens only exist locally and on Vercel preview deployments, never in production.
 */
export const STAYS_PREVIEW = process.env.VERCEL_ENV !== "production";
