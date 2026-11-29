/**
 * Data lifetimes for stays. The database enforces them (get_stay_guide and
 * purge_expired_stays); stays-sql-sync.test.ts fails if the two drift.
 */

/** The personal link still opens this many days after check-out (thanks and review). */
export const LINK_DAYS_AFTER_CHECKOUT = 7;

/** Stays and their requests are deleted this many days after check-out. */
export const RETENTION_DAYS = 30;
