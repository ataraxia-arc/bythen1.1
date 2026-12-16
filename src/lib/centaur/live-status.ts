import { createServerFn } from "@tanstack/react-start";
import { classifyLiveGate, type LiveGate } from "@/domain/live-gate";

/** Reports configuration only. It does not call Centaur and does not return secrets. */
export const getLiveGate = createServerFn({ method: "POST" })
  .validator(() => null)
  .handler(async (): Promise<Exclude<LiveGate, "unknown">> => {
    const { env, isMultiInstanceHost } = await import("../env.server.ts");
    const { resolveQuotaStore } = await import("./shared-quota.ts");
    const store = await resolveQuotaStore();
    return classifyLiveGate({
      keyPresent: Boolean(env("CENTAUR_API_KEY")),
      hosted: isMultiInstanceHost(),
      publicLive: env("CENTAUR_ALLOW_PUBLIC_LIVE") === "1",
      quotaConfigured: store !== null,
    });
  });
