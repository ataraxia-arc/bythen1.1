import {
  enforcementRecordBucket,
  interpretEnforcement,
  type DatabaseReadiness,
  type EnforcementRecord,
} from "../../domain/deployment-report.ts";
import { quotaDatabaseUrl } from "./shared-quota.ts";

const CACHE_MS = 20_000;

type Probe = { at: number; database: DatabaseReadiness; enforcement: EnforcementRecord };

let cache: Probe | null = null;

export function resetQuotaReadinessForTests(): void {
  cache = null;
}

function sslFor(url: string): { rejectUnauthorized: true } | undefined {
  return /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: true };
}

/**
 * One short read. It does not create the table and does not write a quota row.
 * A successful answer is reused briefly so opening the page does not reconnect every time.
 */
export async function readQuotaReadiness(releaseId: string): Promise<{
  database: DatabaseReadiness;
  enforcement: EnforcementRecord;
}> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_MS) {
    return { database: cache.database, enforcement: cache.enforcement };
  }
  const probed = await probe(releaseId);
  cache = { at: now, ...probed };
  return probed;
}

async function probe(releaseId: string): Promise<{ database: DatabaseReadiness; enforcement: EnforcementRecord }> {
  const url = quotaDatabaseUrl();
  if (!url) return { database: "absent", enforcement: "not-applicable" };
  const bucket = enforcementRecordBucket(releaseId);
  let pool: { query: (text: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>; end: () => Promise<void> } | null =
    null;
  try {
    const { default: pg } = await import("pg");
    pool = new pg.Pool({
      connectionString: url,
      max: 1,
      connectionTimeoutMillis: 4_000,
      idleTimeoutMillis: 1_000,
      ssl: sslFor(url),
    });
    const relation = await pool.query("SELECT to_regclass('public.bythen_upstream_quota') AS relation");
    if (!relation.rows[0]?.relation) return { database: "no-table", enforcement: "not-applicable" };
    if (!bucket) return { database: "operational", enforcement: "not-recorded" };
    const recorded = await pool.query("SELECT stamps FROM bythen_upstream_quota WHERE bucket = $1", [bucket]);
    const enforcement = interpretEnforcement(recorded.rows[0]?.stamps, releaseId);
    return { database: "operational", enforcement };
  } catch {
    return { database: "unreachable", enforcement: "not-applicable" };
  } finally {
    await pool?.end().catch(() => undefined);
  }
}
