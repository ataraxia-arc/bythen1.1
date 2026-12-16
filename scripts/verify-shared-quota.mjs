#!/usr/bin/env node
/**
 * Proves the shared quota table can admit, deny, and lease.
 * Skips when no database URL is configured. Never prints a connection string.
 */
import pg from "pg";
import {
  GLOBAL_UPSTREAM_CALLS_PER_HOUR,
  pruneAndAdmit,
  QUOTA_WINDOW_MS,
  quotaDatabaseUrl,
  VISITOR_UPSTREAM_CALLS_PER_HOUR,
} from "../src/lib/centaur/shared-quota.ts";
import { getPostgresQuotaStore, QUOTA_TABLE_SQL, resetPostgresQuotaForTests } from "../src/lib/centaur/postgres-quota.ts";

function redact(error) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "unknown";
  const message = String(error && error.message ? error.message : error)
    .replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted]")
    .slice(0, 240);
  return `${code}: ${message}`;
}

const url = quotaDatabaseUrl();
if (!url) {
  console.log("[quota] no database URL — shared enforcement check skipped");
  process.exit(0);
}

const ssl = /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: true };
const visitorKey = "b".repeat(16);

async function lockedDecision(client) {
  const now = Date.now();
  await client.query("BEGIN");
  try {
    await client.query(QUOTA_TABLE_SQL);
    await client.query(`INSERT INTO bythen_upstream_quota (bucket) VALUES ($1) ON CONFLICT (bucket) DO NOTHING`, [
      "global",
    ]);
    await client.query(`INSERT INTO bythen_upstream_quota (bucket) VALUES ($1) ON CONFLICT (bucket) DO NOTHING`, [
      `v:${visitorKey}`,
    ]);
    const locked = await client.query(
      `SELECT bucket FROM bythen_upstream_quota WHERE bucket = $1 OR bucket = $2 ORDER BY bucket FOR UPDATE`,
      ["global", `v:${visitorKey}`],
    );
    if (locked.rows.length < 2) throw new Error("quota row lock did not return both buckets");
    const denied = pruneAndAdmit(
      Array.from({ length: GLOBAL_UPSTREAM_CALLS_PER_HOUR }, () => now),
      [],
      {
        now,
        visitorKey,
        windowMs: QUOTA_WINDOW_MS,
        globalLimit: GLOBAL_UPSTREAM_CALLS_PER_HOUR,
        visitorLimit: VISITOR_UPSTREAM_CALLS_PER_HOUR,
      },
    );
    if (denied.admit) throw new Error("a full window was admitted");
    const admitted = pruneAndAdmit([], [], {
      now,
      visitorKey,
      windowMs: QUOTA_WINDOW_MS,
      globalLimit: GLOBAL_UPSTREAM_CALLS_PER_HOUR,
      visitorLimit: VISITOR_UPSTREAM_CALLS_PER_HOUR,
    });
    if (!admitted.admit) throw new Error("an empty window was refused");
  } finally {
    await client.query("ROLLBACK");
  }
}

async function removeMarker(marker) {
  const pool = new pg.Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 8_000, ssl });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const rows = await client.query(
      `SELECT bucket, stamps FROM bythen_upstream_quota WHERE bucket = 'global' OR bucket = $1 FOR UPDATE`,
      [`v:${visitorKey}`],
    );
    for (const row of rows.rows) {
      const parsed = typeof row.stamps === "string" ? JSON.parse(row.stamps) : row.stamps;
      const stamps = Array.isArray(parsed) ? parsed.filter((stamp) => stamp !== marker) : [];
      await client.query(`UPDATE bythen_upstream_quota SET stamps = $2::jsonb WHERE bucket = $1`, [
        row.bucket,
        JSON.stringify(stamps),
      ]);
    }
    await client.query(`UPDATE bythen_upstream_quota SET inflight = 0, inflight_until = 0 WHERE bucket = 'global'`);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

async function main() {
  const pool = new pg.Pool({ connectionString: url, max: 1, connectionTimeoutMillis: 8_000, ssl });
  const client = await pool.connect();
  try {
    await lockedDecision(client);
  } finally {
    client.release();
    await pool.end();
  }

  const marker = Date.now();
  let store;
  try {
    store = await getPostgresQuotaStore(url);
    const reserved = await store.reserve({
      now: marker,
      visitorKey,
      windowMs: QUOTA_WINDOW_MS,
      globalLimit: GLOBAL_UPSTREAM_CALLS_PER_HOUR,
      visitorLimit: VISITOR_UPSTREAM_CALLS_PER_HOUR,
    });
    if (!reserved.ok) throw new Error("the shared store refused an open budget");
    const held = await store.acquireInflight(marker, 30_000);
    if (!held) throw new Error("the in-flight lease was not acquired");
    const second = await store.acquireInflight(marker, 30_000);
    if (second) throw new Error("a second in-flight lease was acquired");
    await store.releaseInflight();
  } finally {
    if (store) await removeMarker(marker);
    resetPostgresQuotaForTests();
  }
  console.log("[quota] shared enforcement admitted one call, denied a full window, and held one in-flight lease");
}

main().catch((error) => {
  console.error(`[quota] shared enforcement failed: ${redact(error)}`);
  process.exit(1);
});
