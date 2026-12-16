/** Process-local sliding window. It does not coordinate across server instances. */

export function createUpstreamBudget(limit: number, windowMs: number) {
  const stamps: number[] = [];
  return {
    tryTake(now: number): boolean {
      const expiredAt = now - windowMs;
      while (stamps.length > 0 && stamps[0] <= expiredAt) stamps.shift();
      if (stamps.length >= limit) return false;
      stamps.push(now);
      return true;
    },
    reset(): void {
      stamps.length = 0;
    },
  };
}

/** One investigation is several Centaur calls. Six per process-hour stays far under a 1000-request key. */
export const LIVE_INVESTIGATIONS_PER_HOUR = 6;
export const LIVE_BUDGET_WINDOW_MS = 60 * 60 * 1000;

export const PUBLIC_LIVE_DISABLED_MESSAGE =
  "Live Centaur is turned off on this hosted deployment until a shared request limit is configured. No Centaur request was sent, and demo records were not substituted.";

export const HOURLY_BUDGET_MESSAGE =
  "Live reads are paused on this server process because its hourly investigation budget is used. No Centaur request was sent, and demo records were not substituted.";

export const CONCURRENT_UPSTREAM_MESSAGE =
  "Another live read is already in progress on this server process. No additional Centaur request was sent, and demo records were not substituted.";
