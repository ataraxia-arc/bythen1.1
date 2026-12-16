import { execSync } from "node:child_process";

/** Twelve hex characters of the commit that this build compiled. Not a secret. */
export function releaseId() {
  const fromEnv = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "").trim();
  if (/^[0-9a-f]{7,40}$/i.test(fromEnv)) return fromEnv.slice(0, 12).toLowerCase();
  try {
    const sha = execSync("git rev-parse HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^[0-9a-f]{7,40}$/i.test(sha)) return sha.slice(0, 12).toLowerCase();
  } catch {
    return "unlabeled";
  }
  return "unlabeled";
}
