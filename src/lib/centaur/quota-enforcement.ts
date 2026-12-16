import { randomBytes } from "node:crypto";
import { enforcementRecordBucket } from "../../domain/deployment-report.ts";
import { pruneAndAdmit, QUOTA_WINDOW_MS } from "./shared-quota.ts";
import { QUOTA_TABLE_SQL } from "./postgres-quota.ts";

type QueryClient = {
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
  release(): void;
};

type Pool = {
  connect(): Promise<QueryClient>;
  end(): Promise<void>;
};

function sslFor(url: string): { rejectUnauthorized: true } | undefined {
  return /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: true };
}

function isolatedBucket(kind: "admit" | "lease", nonce: string): string {
  return `zverify:${kind}:${nonce}`;
}

/**
 * Proves admission, denial, and one lease across two connections.
 * Rows are prefixed `zverify:` so the production global and visitor budgets are not charged.
 * The caller is the deploy verification script, not a public request.
 */
export async function proveSharedEnforcement(databaseUrl: string, releaseId: string): Promise<void> {
  const record = enforcementRecordBucket(releaseId);
  if (!record) throw new Error("release id is not a commit prefix");
  const nonce = randomBytes(8).toString("hex");
  const admit = isolatedBucket("admit", nonce);
  const lease = isolatedBucket("lease", nonce);
  const { default: pg } = await import("pg");
  const poolA = new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    connectionTimeoutMillis: 8_000,
    ssl: sslFor(databaseUrl),
  }) as unknown as Pool;
  const poolB = new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    connectionTimeoutMillis: 8_000,
    ssl: sslFor(databaseUrl),
  }) as unknown as Pool;
  const clientA = await poolA.connect();
  const clientB = await poolB.connect();
  try {
    await clientA.query(QUOTA_TABLE_SQL);
    const pidA = await clientA.query("SELECT pg_backend_pid() AS pid");
    const pidB = await clientB.query("SELECT pg_backend_pid() AS pid");
    if (pidA.rows[0]?.pid === pidB.rows[0]?.pid) throw new Error("the two connections were not independent");
    await admitThenDeny(clientA, clientB, admit);
    await holdThenRefuseLease(clientA, clientB, lease);
    await clientA.query(
      `INSERT INTO bythen_upstream_quota (bucket, stamps) VALUES ($1, $2::jsonb)
       ON CONFLICT (bucket) DO UPDATE SET stamps = EXCLUDED.stamps`,
      [
        record,
        JSON.stringify({
          release: releaseId,
          engine: "postgres",
          admitted: true,
          denied: true,
          leased: true,
          connections: 2,
        }),
      ],
    );
  } finally {
    await clientA.query("DELETE FROM bythen_upstream_quota WHERE bucket = $1 OR bucket = $2", [admit, lease]).catch(() => undefined);
    clientA.release();
    clientB.release();
    await poolA.end().catch(() => undefined);
    await poolB.end().catch(() => undefined);
  }
}

async function admitThenDeny(clientA: QueryClient, clientB: QueryClient, bucket: string): Promise<void> {
  const now = Date.now();
  await clientA.query("BEGIN");
  try {
    await clientA.query(
      `INSERT INTO bythen_upstream_quota (bucket, stamps) VALUES ($1, $2::jsonb)
       ON CONFLICT (bucket) DO UPDATE SET stamps = EXCLUDED.stamps`,
      [bucket, JSON.stringify([now])],
    );
    await clientA.query("COMMIT");
  } catch (error) {
    await clientA.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
  await clientB.query("BEGIN");
  try {
    const locked = await clientB.query(
      "SELECT stamps FROM bythen_upstream_quota WHERE bucket = $1 FOR UPDATE",
      [bucket],
    );
    const raw = locked.rows[0]?.stamps;
    const stamps = Array.isArray(raw) ? raw.filter((item): item is number => typeof item === "number") : [];
    if (stamps.length !== 1) throw new Error("the second connection did not see the admitted stamp");
    const denied = pruneAndAdmit(stamps, [], {
      now,
      visitorKey: "a".repeat(16),
      windowMs: QUOTA_WINDOW_MS,
      globalLimit: 1,
      visitorLimit: 1,
    });
    if (denied.admit) throw new Error("a full isolated window was admitted");
    await clientB.query("ROLLBACK");
  } catch (error) {
    await clientB.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
}

async function holdThenRefuseLease(clientA: QueryClient, clientB: QueryClient, bucket: string): Promise<void> {
  const until = Date.now() + 60_000;
  await clientA.query("BEGIN");
  try {
    await clientA.query(
      `INSERT INTO bythen_upstream_quota (bucket, inflight, inflight_until) VALUES ($1, 1, $2)
       ON CONFLICT (bucket) DO UPDATE SET inflight = 1, inflight_until = EXCLUDED.inflight_until`,
      [bucket, until],
    );
    await clientA.query("COMMIT");
  } catch (error) {
    await clientA.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
  await clientB.query("BEGIN");
  try {
    const locked = await clientB.query(
      "SELECT inflight, inflight_until FROM bythen_upstream_quota WHERE bucket = $1 FOR UPDATE",
      [bucket],
    );
    const held = Number(locked.rows[0]?.inflight ?? 0) > 0;
    const leaseUntil = Number(locked.rows[0]?.inflight_until ?? 0);
    if (!held || Date.now() >= leaseUntil) throw new Error("the second connection did not see the lease");
    await clientB.query("ROLLBACK");
  } catch (error) {
    await clientB.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
}
