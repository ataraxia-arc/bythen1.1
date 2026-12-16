#!/usr/bin/env node
/**
 * Deploy verification for the shared quota table.
 * Skips when no database URL is configured. Never prints a connection string.
 * Uses zverify: rows only. It does not charge the global or visitor budgets.
 */
import { proveSharedEnforcement } from "../src/lib/centaur/quota-enforcement.ts";
import { quotaDatabaseUrl } from "../src/lib/centaur/shared-quota.ts";
import { releaseId } from "./release-id.mjs";

function redact(error) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "unknown";
  const message = String(error && error.message ? error.message : error)
    .replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted]")
    .slice(0, 240);
  return `${code}: ${message}`;
}

const url = quotaDatabaseUrl();
const release = releaseId();
if (!url) {
  console.log("[quota] no database URL — shared enforcement check skipped. This is not hosted verification.");
  process.exit(0);
}

proveSharedEnforcement(url, release)
  .then(() => {
    console.log(`[quota] postgres enforcement recorded for ${release}: admitted, denied, leased, two connections`);
  })
  .catch((error) => {
    console.error(`[quota] shared enforcement failed: ${redact(error)}`);
    process.exit(1);
  });
