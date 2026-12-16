import type { QuotaStore, ReserveInput, ReserveResult } from "./shared-quota.ts";
import { pruneAndAdmit } from "./shared-quota.ts";

export const QUOTA_TABLE_SQL = `CREATE TABLE IF NOT EXISTS bythen_upstream_quota (
  bucket text PRIMARY KEY,
  stamps jsonb NOT NULL DEFAULT '[]'::jsonb,
  inflight integer NOT NULL DEFAULT 0,
  inflight_until bigint NOT NULL DEFAULT 0
)`;

const GLOBAL_BUCKET = "global";

type Row = { bucket: string; stamps: unknown; inflight: number | string; inflight_until: number | string };

type QueryClient = {
  query(text: string, params?: unknown[]): Promise<{ rows: Row[] }>;
};

function visitorBucket(visitorKey: string): string {
  const key = /^[a-f0-9]{16}$/.test(visitorKey) ? visitorKey : "unknown";
  return `v:${key}`;
}

function readStamps(value: unknown): number[] {
  const parsed = typeof value === "string" ? (JSON.parse(value) as unknown) : value;
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is number => typeof item === "number" && Number.isFinite(item));
}

async function rollback(client: QueryClient): Promise<void> {
  await client.query("ROLLBACK").catch(() => undefined);
}

export async function reserveInTransaction(client: QueryClient, input: ReserveInput): Promise<ReserveResult> {
  const visitor = visitorBucket(input.visitorKey);
  await client.query("BEGIN");
  try {
    await client.query(`INSERT INTO bythen_upstream_quota (bucket) VALUES ($1) ON CONFLICT (bucket) DO NOTHING`, [
      GLOBAL_BUCKET,
    ]);
    await client.query(`INSERT INTO bythen_upstream_quota (bucket) VALUES ($1) ON CONFLICT (bucket) DO NOTHING`, [
      visitor,
    ]);
    const locked = await client.query(
      `SELECT bucket, stamps, inflight, inflight_until FROM bythen_upstream_quota WHERE bucket = $1 OR bucket = $2 ORDER BY bucket FOR UPDATE`,
      [GLOBAL_BUCKET, visitor],
    );
    const globalRow = locked.rows.find((row) => row.bucket === GLOBAL_BUCKET);
    const visitorRow = locked.rows.find((row) => row.bucket === visitor);
    const decision = pruneAndAdmit(readStamps(globalRow?.stamps), readStamps(visitorRow?.stamps), input);
    await client.query(`UPDATE bythen_upstream_quota SET stamps = $2::jsonb WHERE bucket = $1`, [
      GLOBAL_BUCKET,
      JSON.stringify(decision.globalStamps),
    ]);
    await client.query(`UPDATE bythen_upstream_quota SET stamps = $2::jsonb WHERE bucket = $1`, [
      visitor,
      JSON.stringify(decision.visitorStamps),
    ]);
    await client.query("COMMIT");
    if (!decision.admit) return { ok: false, scope: decision.scope ?? "global" };
    return { ok: true };
  } catch (error) {
    await rollback(client);
    throw error;
  }
}

export async function acquireInflightInTransaction(client: QueryClient, now: number, leaseMs: number): Promise<boolean> {
  await client.query("BEGIN");
  try {
    await client.query(`INSERT INTO bythen_upstream_quota (bucket) VALUES ($1) ON CONFLICT (bucket) DO NOTHING`, [
      GLOBAL_BUCKET,
    ]);
    const locked = await client.query(
      `SELECT inflight, inflight_until FROM bythen_upstream_quota WHERE bucket = $1 ORDER BY bucket FOR UPDATE`,
      [GLOBAL_BUCKET],
    );
    const row = locked.rows[0];
    const held = Number(row?.inflight ?? 0) > 0;
    const until = Number(row?.inflight_until ?? 0);
    if (held && now < until) {
      await client.query("COMMIT");
      return false;
    }
    await client.query(`UPDATE bythen_upstream_quota SET inflight = 1, inflight_until = $2 WHERE bucket = $1`, [
      GLOBAL_BUCKET,
      now + leaseMs,
    ]);
    await client.query("COMMIT");
    return true;
  } catch (error) {
    await rollback(client);
    throw error;
  }
}

type PoolLike = {
  connect(): Promise<QueryClient & { release(): void }>;
  query(text: string, params?: unknown[]): Promise<unknown>;
};

let poolPromise: Promise<PoolLike> | null = null;

export async function getPostgresQuotaStore(databaseUrl: string): Promise<QuotaStore> {
  if (!poolPromise) {
    poolPromise = (async () => {
      const { default: pg } = await import("pg");
      const pool = new pg.Pool({
        connectionString: databaseUrl,
        max: 2,
        connectionTimeoutMillis: 5_000,
        idleTimeoutMillis: 10_000,
        ssl: /localhost|127\.0\.0\.1/.test(databaseUrl) ? undefined : { rejectUnauthorized: true },
      });
      await pool.query(QUOTA_TABLE_SQL);
      return pool as unknown as PoolLike;
    })();
  }
  let pool: PoolLike;
  try {
    pool = await poolPromise;
  } catch (error) {
    poolPromise = null;
    throw error;
  }

  async function withClient<T>(fn: (client: QueryClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      return await fn(client);
    } finally {
      client.release();
    }
  }

  return {
    reserve(input) {
      return withClient((client) => reserveInTransaction(client, input));
    },
    acquireInflight(now, leaseMs) {
      return withClient((client) => acquireInflightInTransaction(client, now, leaseMs));
    },
    async releaseInflight() {
      await pool.query(`UPDATE bythen_upstream_quota SET inflight = 0, inflight_until = 0 WHERE bucket = $1`, [
        GLOBAL_BUCKET,
      ]);
    },
  };
}

/** Test hook. Does not connect. */
export function resetPostgresQuotaForTests(): void {
  poolPromise = null;
}
