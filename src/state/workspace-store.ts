import { useMemo } from "react";
import { create } from "zustand";
import { analyzeDraft, draftWithCutoff, proposeCorrections, validateDraft } from "@/domain/analyze";
import { draftFromCoverage, validateAcquisition } from "@/domain/centaur-read";
import { providerFaultEnabled } from "@/domain/fault-hook";
import { liveDraftForWindow, narrowerWindow, recentReviewWindow, supportedAsset, UNARMED_LIVE_DRAFT } from "@/domain/presets";
import { faultAdapter, isAnalyzableSnapshot, sanitizeProviderError } from "@/domain/providers";
import type { AnalysisResult, ClaimDraft, DataMode, Direction, ProviderSnapshot } from "@/domain/types";
import { liveGateMessage, type LiveGate } from "@/domain/live-gate";
import type { DeploymentReport } from "@/domain/deployment-report";
import { createLoadGate, shouldResetLiveSession } from "@/state/load-gate";

export type LockMode = "none" | "time" | "count";

export const LIVE_READY_MESSAGE =
  "No Centaur request has been sent. Review the UTC interval, then run the investigation. Demo records are not shown.";

type WorkspaceData = {
  dataMode: DataMode;
  snapshot: ProviderSnapshot;
  draft: ClaimDraft;
  excludedIds: string[];
  lockMode: LockMode;
  selectedId: string | null;
  correctionNotice: string | null;
  /** True only while `?verify=provider-error` is forcing the fault adapter. */
  readFault: boolean;
  /** Claim restored by Reset while a Centaur review is loaded. */
  liveBaseline: ClaimDraft | null;
  /** The interval that was actually sent. Null until the user runs a live investigation. */
  pendingPlan: { start: string; end: string } | null;
  /** True when the composer interval no longer matches the loaded review. */
  windowStale: boolean;
  /** Live mode is selected, but no read has been requested yet. */
  awaitingRun: boolean;
  /** True after the browser clock has supplied a recent review window. */
  clockArmed: boolean;
  validationMessage: string | null;
  /** Server configuration only. Never a credential. */
  liveGate: LiveGate;
  /** Read-only release and database report. Null until the server answers. */
  deploymentReport: DeploymentReport | null;
};

type WorkspaceStore = WorkspaceData & {
  load: () => Promise<void>;
  setDataMode: (mode: DataMode) => void;
  returnToDemo: () => void;
  patchDraft: (patch: Partial<ClaimDraft>) => void;
  keepTime: () => void;
  keepCount: () => void;
  unlock: () => void;
  toggleExcluded: (id: string) => void;
  restoreAll: () => void;
  select: (id: string | null) => void;
  resetClaim: () => void;
  runInvestigation: () => void;
  moveCutoff: (iso: string) => void;
  armRecentWindow: () => void;
  applyLivePreset: (hours: 24 | 48) => void;
  applyCountPreset: () => void;
  prepareNarrower: () => void;
  startAnother: () => void;
  refreshLiveGate: () => Promise<void>;
};

function analysisOf(state: WorkspaceData): AnalysisResult | null {
  if (state.windowStale || state.awaitingRun) return null;
  if (!isAnalyzableSnapshot(state.snapshot)) return null;
  return analyzeDraft({
    draft: state.draft,
    records: state.snapshot.records,
    excludedIds: state.excludedIds,
    coverage: state.snapshot.coverage,
  });
}

function finish(state: WorkspaceData): WorkspaceData {
  if (state.snapshot.state !== "ready" || state.windowStale || state.awaitingRun) return state;
  let next = state;
  const current = analysisOf(next);
  if (!current) return next;

  if (
    next.lockMode === "time" &&
    current.status !== "invalid_claim" &&
    current.status !== "incomplete_coverage"
  ) {
    const proposal = proposeCorrections(current);
    if (proposal.keepTime.available && proposal.keepTime.nextCount !== null) {
      const countRaw = String(proposal.keepTime.nextCount);
      if (next.draft.countRaw !== countRaw) {
        next = { ...next, draft: { ...next.draft, countRaw } };
      }
    }
  }

  if (
    next.lockMode === "count" &&
    current.status !== "invalid_claim" &&
    current.status !== "incomplete_coverage"
  ) {
    const proposal = proposeCorrections(current);
    if (proposal.keepCount.available && proposal.keepCount.nextCutoff) {
      const nextDraft = draftWithCutoff(next.draft, proposal.keepCount.nextCutoff);
      if (
        nextDraft.cutoff !== next.draft.cutoff ||
        nextDraft.cutoffIso !== next.draft.cutoffIso ||
        nextDraft.startIso !== next.draft.startIso ||
        nextDraft.reviewEndIso !== next.draft.reviewEndIso
      ) {
        next = { ...next, draft: nextDraft };
      }
    }
  }

  const settled = analysisOf(next);
  if (!settled) return next;

  if (settled.status === "invalid_claim" || settled.status === "incomplete_coverage") {
    if (next.lockMode !== "none") {
      return {
        ...next,
        lockMode: "none",
        correctionNotice:
          settled.status === "invalid_claim"
            ? "The correction lock was released because the claim is invalid."
            : "The correction lock was released because coverage is incomplete. No definitive correction is claimed.",
      };
    }
    return { ...next, correctionNotice: null };
  }

  if (next.lockMode === "count" && !settled.earliestSupportedTime) {
    return {
      ...next,
      lockMode: "none",
      correctionNotice: "No supported correction time can be determined within the reviewed records.",
    };
  }

  if (next.lockMode === "time" && (settled.observedDistinctCount ?? 0) < 1) {
    return {
      ...next,
      lockMode: "none",
      correctionNotice:
        "No qualifying traders were published by this cutoff, so the count cannot be set to a positive observed number.",
    };
  }

  return { ...next, correctionNotice: null };
}

const loads = createLoadGate();

function faultRequested(): boolean {
  if (typeof window === "undefined") return false;
  return providerFaultEnabled(import.meta.env.DEV, window.location.search);
}

function clearFaultQuery(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("verify")) return;
  url.searchParams.delete("verify");
  const query = url.searchParams.toString();
  window.history.replaceState(null, "", `${url.pathname}${query ? `?${query}` : ""}${url.hash}`);
}

function liveHolding(): Pick<WorkspaceData, "snapshot" | "awaitingRun" | "windowStale" | "pendingPlan" | "validationMessage"> {
  return {
    snapshot: { state: "unavailable", mode: "live", message: LIVE_READY_MESSAGE },
    awaitingRun: true,
    windowStale: true,
    pendingPlan: null,
    validationMessage: null,
  };
}

export const useWorkspace = create<WorkspaceStore>((set, get) => ({
  dataMode: "live",
  snapshot: { state: "unavailable", mode: "live", message: LIVE_READY_MESSAGE },
  draft: UNARMED_LIVE_DRAFT,
  excludedIds: [],
  lockMode: "none",
  selectedId: null,
  correctionNotice: null,
  readFault: false,
  liveBaseline: null,
  pendingPlan: null,
  windowStale: true,
  awaitingRun: true,
  clockArmed: false,
  validationMessage: null,
  liveGate: "unknown",
  deploymentReport: null,

  refreshLiveGate: async () => {
    try {
      const [{ getLiveGate }, { getDeploymentReport }] = await Promise.all([
        import("@/lib/centaur/live-status"),
        import("@/lib/centaur/deployment-status"),
      ]);
      const [gate, deploymentReport] = await Promise.all([getLiveGate(), getDeploymentReport()]);
      const current = get();
      if (
        current.dataMode === "live" &&
        current.awaitingRun &&
        current.snapshot.state === "unavailable"
      ) {
        set({
          liveGate: gate,
          deploymentReport,
          snapshot: { state: "unavailable", mode: "live", message: liveGateMessage(gate) },
        });
        return;
      }
      set({ liveGate: gate, deploymentReport });
    } catch {
      set({ liveGate: "unknown" });
    }
  },

  load: async () => {
    const mode = get().dataMode;
    const request = loads.begin();
    const fault = mode !== "live" && faultRequested();
    const plan = mode === "live" ? get().pendingPlan : null;
    if (mode === "live" && !plan) {
      set({ ...liveHolding(), readFault: false });
      return;
    }
    set({
      readFault: fault,
      awaitingRun: false,
      windowStale: false,
      snapshot: { state: "loading", mode },
    });
    try {
      const snapshot = fault
        ? await faultAdapter.load()
        : mode === "live"
          ? await loadLiveFromServer(plan)
          : await loadEngineeringFixture();
      if (!loads.isCurrent(request)) return;
      if (shouldResetLiveSession(snapshot.state, snapshot.state === "ready" ? snapshot.provenance.origin : null)) {
        const ready = snapshot.state === "ready" ? snapshot : null;
        if (!ready || !isAnalyzableSnapshot(ready)) {
          set({ snapshot, readFault: false, awaitingRun: false });
          return;
        }
        const previous = get().draft;
        const generated = draftFromCoverage(ready.coverage, previous.asset || ready.coverage.assets[0] || "BTC");
        const sameWindow =
          previous.startIso === ready.coverage.windowStart && previous.reviewEndIso === ready.coverage.windowEnd;
        const draft = sameWindow
          ? {
              ...previous,
              asset: supportedAsset(previous.asset),
              startIso: ready.coverage.windowStart,
              reviewEndIso: ready.coverage.windowEnd,
              sessionDate: ready.coverage.windowEnd.slice(0, 10),
            }
          : { ...generated, asset: supportedAsset(previous.asset || generated.asset) };
        set({
          snapshot: ready,
          readFault: false,
          awaitingRun: false,
          windowStale: false,
          draft,
          liveBaseline: draft,
          excludedIds: [],
          lockMode: "none",
          selectedId: null,
          correctionNotice: null,
          validationMessage: null,
        });
        return;
      }
      set({ snapshot, readFault: false, awaitingRun: false, windowStale: false });
    } catch (error) {
      if (!loads.isCurrent(request)) return;
      set({
        readFault: fault,
        awaitingRun: false,
        windowStale: false,
        snapshot: { state: "error", mode, message: sanitizeProviderError(error) },
      });
    }
  },

  setDataMode: (dataMode) => {
    if (dataMode === "fixture") {
      if (!import.meta.env.DEV) return;
      clearFaultQuery();
      void import("@/domain/fixture.ts").then(({ INITIAL_DRAFT }) => {
        engineeringDraft = INITIAL_DRAFT;
        set({
          dataMode,
          readFault: false,
          selectedId: null,
          draft: INITIAL_DRAFT,
          liveBaseline: null,
          excludedIds: [],
          lockMode: "none",
          correctionNotice: null,
          pendingPlan: null,
          windowStale: false,
          awaitingRun: false,
          validationMessage: null,
          clockArmed: true,
          snapshot: { state: "loading", mode: "fixture" },
        });
        void get().load();
      });
      return;
    }
    clearFaultQuery();
    loads.begin();
    const draft = liveDraftForWindow(recentReviewWindow(48, new Date()), supportedAsset(get().draft.asset), "3");
    set({
      dataMode: "live",
      readFault: false,
      selectedId: null,
      draft,
      liveBaseline: null,
      excludedIds: [],
      lockMode: "none",
      correctionNotice: null,
      snapshot: { state: "unavailable", mode: "live", message: liveGateMessage(get().liveGate) },
      awaitingRun: true,
      windowStale: true,
      pendingPlan: null,
      validationMessage: null,
      clockArmed: true,
    });
    void get().refreshLiveGate();
  },

  returnToDemo: () => {
    get().setDataMode("fixture");
  },

  patchDraft: (patch) => {
    const current = get();
    const windowTouched =
      current.dataMode === "live" &&
      ((patch.startIso !== undefined && patch.startIso !== current.draft.startIso) ||
        (patch.reviewEndIso !== undefined && patch.reviewEndIso !== current.draft.reviewEndIso));
    if (windowTouched) {
      loads.begin();
      set({
        ...current,
        draft: { ...current.draft, ...patch },
        windowStale: true,
        awaitingRun: true,
        pendingPlan: null,
        lockMode: "none",
        selectedId: null,
        validationMessage: null,
        correctionNotice:
          "The review interval changed. Previous records are hidden until you run the investigation. Nothing was requested.",
        snapshot: { state: "unavailable", mode: "live", message: LIVE_READY_MESSAGE },
      });
      return;
    }
    if (current.lockMode === "time" && patch.countRaw !== undefined) {
      const { countRaw: _ignored, ...rest } = patch;
      patch = rest;
    }
    if (current.lockMode === "count" && (patch.cutoff !== undefined || patch.cutoffIso !== undefined)) {
      const { cutoff: _cutoff, cutoffIso: _cutoffIso, ...rest } = patch;
      patch = rest;
    }
    if (Object.keys(patch).length === 0) return;
    set(finish({ ...current, draft: { ...current.draft, ...patch }, validationMessage: null }));
  },

  keepTime: () => {
    const current = get();
    const analysis = analysisOf(current);
    if (!analysis) return;
    const proposal = proposeCorrections(analysis);
    if (!proposal.keepTime.available) {
      set({ ...current, lockMode: "none", correctionNotice: proposal.keepTime.message });
      return;
    }
    set(finish({ ...current, lockMode: "time", correctionNotice: null }));
  },

  keepCount: () => {
    const current = get();
    const analysis = analysisOf(current);
    if (!analysis) return;
    const proposal = proposeCorrections(analysis);
    if (!proposal.keepCount.available || !proposal.keepCount.nextCutoff) {
      set({ ...current, lockMode: "none", correctionNotice: proposal.keepCount.message });
      return;
    }
    set(finish({ ...current, lockMode: "count", correctionNotice: null }));
  },

  unlock: () => set({ lockMode: "none", correctionNotice: null }),

  toggleExcluded: (id) => {
    const current = get();
    const excludedIds = current.excludedIds.includes(id)
      ? current.excludedIds.filter((item) => item !== id)
      : [...current.excludedIds, id];
    set(finish({ ...current, excludedIds }));
  },

  restoreAll: () => {
    const current = get();
    set(finish({ ...current, excludedIds: [] }));
  },

  select: (selectedId) => set({ selectedId }),

  resetClaim: () => {
    const current = get();
    if (current.dataMode === "live") {
      const baseline = current.liveBaseline;
      if (!baseline) return;
      set(
        finish({
          ...current,
          draft: baseline,
          excludedIds: [],
          lockMode: "none",
          selectedId: null,
          correctionNotice: null,
          validationMessage: null,
        }),
      );
      return;
    }
    set({
      draft: engineeringDraft ?? current.draft,
      excludedIds: [],
      lockMode: "none",
      selectedId: null,
      correctionNotice: null,
      validationMessage: null,
      windowStale: false,
    });
  },

  runInvestigation: () => {
    const current = get();
    if (current.dataMode !== "live") {
      const checked = validateDraft(current.draft);
      set({
        validationMessage: checked.issues.length > 0 ? "Fix the claim before treating this demonstration as scored." : null,
        windowStale: false,
        awaitingRun: false,
      });
      return;
    }
    const start = current.draft.startIso;
    const end = current.draft.reviewEndIso;
    if (!start || !end) {
      set({ validationMessage: "Set a review start and end in UTC. The request was not sent." });
      return;
    }
    const plan = validateAcquisition({ symbols: ["BTC", "ETH", "SOL"], start, end });
    if (!plan.ok) {
      set({ validationMessage: plan.message, windowStale: true, awaitingRun: true });
      return;
    }
    set({ validationMessage: null, pendingPlan: { start, end }, awaitingRun: false, windowStale: false });
    void get().load();
  },

  moveCutoff: (iso: string) => {
    const current = get();
    if (current.lockMode === "count" || current.windowStale || current.awaitingRun) return;
    const analysis = analysisOf(current);
    const claim = analysis?.claim;
    if (!analysis || !claim) return;
    if (analysis.status === "invalid_claim" || analysis.status === "incomplete_coverage") return;
    const ms = Date.parse(iso);
    const start = Date.parse(claim.startTime);
    const end = Date.parse(claim.reviewEndTime);
    if (!Number.isFinite(ms) || !Number.isFinite(start) || !Number.isFinite(end) || ms < start || ms > end) return;
    const next = draftWithCutoff(current.draft, new Date(ms).toISOString());
    set(finish({ ...current, draft: next, validationMessage: null }));
  },

  armRecentWindow: () => {
    const current = get();
    if (current.dataMode !== "live" || current.clockArmed) return;
    const draft = liveDraftForWindow(
      recentReviewWindow(48, new Date()),
      supportedAsset(current.draft.asset),
      current.draft.countRaw || "3",
    );
    set({
      draft,
      clockArmed: true,
      correctionNotice: null,
      selectedId: null,
      ...liveHolding(),
    });
  },

  applyLivePreset: (hours) => {
    const current = get();
    loads.begin();
    const draft = liveDraftForWindow(
      recentReviewWindow(hours, new Date()),
      supportedAsset(current.draft.asset),
      current.draft.countRaw || "3",
    );
    set({
      dataMode: "live",
      readFault: false,
      draft,
      liveBaseline: null,
      excludedIds: [],
      lockMode: "none",
      selectedId: null,
      correctionNotice: "Preset applied. It sets the interval only. Run the investigation to retrieve records.",
      clockArmed: true,
      ...liveHolding(),
    });
  },

  applyCountPreset: () => {
    const current = get();
    set(finish({ ...current, lockMode: "none", draft: { ...current.draft, countRaw: "3" }, correctionNotice: null }));
  },

  prepareNarrower: () => {
    const current = get();
    const start = current.draft.startIso;
    const end = current.draft.reviewEndIso;
    if (!start || !end) return;
    const next = narrowerWindow(start, end);
    if (!next) return;
    loads.begin();
    const cutoffMs = Math.max(Date.parse(next.start), Date.parse(next.end) - 12 * 60 * 60 * 1000);
    set({
      ...current,
      draft: {
        ...current.draft,
        startIso: next.start,
        reviewEndIso: next.end,
        cutoffIso: new Date(cutoffMs).toISOString(),
        sessionDate: next.end.slice(0, 10),
      },
      windowStale: true,
      awaitingRun: true,
      pendingPlan: null,
      lockMode: "none",
      selectedId: null,
      correctionNotice:
        "A narrower interval is prepared. Run the investigation when you want it retrieved. Nothing was sent automatically.",
      snapshot: { state: "unavailable", mode: "live", message: LIVE_READY_MESSAGE },
    });
  },

  startAnother: () => {
    if (get().dataMode === "live") {
      get().applyLivePreset(48);
      return;
    }
    get().resetClaim();
  },
}));

async function loadEngineeringFixture(): Promise<ProviderSnapshot> {
  if (!import.meta.env.DEV) {
    return { state: "unavailable", mode: "live", message: LIVE_READY_MESSAGE };
  }
  const { fixtureAdapter } = await import("@/domain/fixture.ts");
  return fixtureAdapter.load();
}

let engineeringDraft: ClaimDraft | null = null;

async function loadLiveFromServer(plan: { start: string; end: string } | null): Promise<ProviderSnapshot> {
  const { getLiveSnapshot } = await import("@/lib/centaur/load-live");
  if (!plan) return getLiveSnapshot({ data: {} });
  return getLiveSnapshot({ data: plan });
}

export function useAnalysis(): AnalysisResult | null {
  const snapshot = useWorkspace((state) => state.snapshot);
  const draft = useWorkspace((state) => state.draft);
  const excludedIds = useWorkspace((state) => state.excludedIds);
  const windowStale = useWorkspace((state) => state.windowStale);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  return useMemo(() => {
    if (windowStale || awaitingRun) return null;
    if (!isAnalyzableSnapshot(snapshot)) return null;
    return analyzeDraft({
      draft,
      records: snapshot.records,
      excludedIds,
      coverage: snapshot.coverage,
    });
  }, [snapshot, draft, excludedIds, windowStale, awaitingRun]);
}

export function isDirection(value: string): value is Direction {
  return value === "long" || value === "short";
}
