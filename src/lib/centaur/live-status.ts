import { createServerFn } from "@tanstack/react-start";
import { classifyLiveGate, type LiveGate } from "@/domain/live-gate";

/** Reports configuration only. It does not call Centaur, create tables, or return secrets. */
export const getLiveGate = createServerFn({ method: "POST" })
  .validator(() => null)
  .handler(async (): Promise<Exclude<LiveGate, "unknown">> => {
    const { env, isMultiInstanceHost } = await import("../env.server.ts");
    const { RELEASE_ID } = await import("../release.ts");
    const { readQuotaReadiness } = await import("./quota-readiness.ts");
    const readiness = await readQuotaReadiness(RELEASE_ID);
    return classifyLiveGate({
      keyPresent: Boolean(env("CENTAUR_API_KEY")),
      hosted: isMultiInstanceHost(),
      publicLive: env("CENTAUR_ALLOW_PUBLIC_LIVE") === "1",
      quotaConfigured: readiness.database === "operational",
    });
  });
