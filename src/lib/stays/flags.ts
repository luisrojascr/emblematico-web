/**
 * Stays are stored in the database, but their panel screens stay off in production until
 * launch: they only exist locally and on Vercel preview deployments.
 */
export const STAYS_PREVIEW = process.env.VERCEL_ENV !== "production";
