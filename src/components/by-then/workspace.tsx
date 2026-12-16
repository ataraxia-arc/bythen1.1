import { useEffect, useState } from "react";
import { ClaimComposer } from "@/components/by-then/claim-composer";
import { CorrectionPanel } from "@/components/by-then/correction-panel";
import { EvidenceTimeline } from "@/components/by-then/evidence-timeline";
import { Guide } from "@/components/by-then/guide";
import { HeaderBar } from "@/components/by-then/header-bar";
import { MethodologyPanel } from "@/components/by-then/methodology-panel";
import { SourceInspector } from "@/components/by-then/source-inspector";
import { ErrorState, LoadingState, UnavailableState } from "@/components/by-then/status-views";
import { RecordFooter, ResultHero } from "@/components/by-then/verification-panel";
import { liveGateMessage } from "@/domain/live-gate";
import { isAnalyzableSnapshot } from "@/domain/providers";
import { useWorkspace } from "@/state/workspace-store";

export function Workspace() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const load = useWorkspace((state) => state.load);
  const refreshLiveGate = useWorkspace((state) => state.refreshLiveGate);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  const windowStale = useWorkspace((state) => state.windowStale);
  const liveGate = useWorkspace((state) => state.liveGate);
  const dataMode = useWorkspace((state) => state.dataMode);

  useEffect(() => {
    void load();
    void refreshLiveGate();
  }, [load, refreshLiveGate]);

  const ready = isAnalyzableSnapshot(snapshot) && !awaitingRun && !windowStale;
  const refused = snapshot.state === "ready" && !isAnalyzableSnapshot(snapshot);
  const showFault = !awaitingRun && (snapshot.state === "error" || refused);
  const showUnavailable = !awaitingRun && snapshot.state === "unavailable";
  const showLoading = !awaitingRun && snapshot.state === "loading";
  const [editClaim, setEditClaim] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <HeaderBar />
      <main className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6 lg:px-8">
        <h1 className="max-w-3xl font-display text-3xl leading-tight tracking-tight text-ink sm:text-4xl">
          What did the evidence support, by then?
        </h1>
        <div className="mt-3 max-w-3xl">
          <Guide />
        </div>
        <div className="mt-6 grid items-start gap-x-10 gap-y-8 xl:grid-cols-[20rem_minmax(0,1fr)_18rem]">
          <div className="order-2 min-w-0 xl:sticky xl:top-4 xl:order-1">
            <button
              type="button"
              className="mb-3 min-h-11 text-sm font-medium text-ink underline-offset-4 hover:underline xl:hidden"
              aria-expanded={editClaim}
              onClick={() => setEditClaim((open) => !open)}
            >
              {editClaim ? "Hide the claim editor" : "Edit the claim"}
            </button>
            <div className={editClaim ? "block" : "hidden xl:block"}>
              <ClaimComposer />
              {showLoading ? (
                <div className="mt-4">
                  <LoadingState />
                </div>
              ) : null}
              {showUnavailable ? (
                <div className="mt-4">
                  <UnavailableState />
                </div>
              ) : null}
              {showFault ? (
                <div className="mt-4">
                  <ErrorState />
                </div>
              ) : null}
            </div>
          </div>
          <div className="order-1 grid min-w-0 gap-10 xl:order-2">
            {ready ? (
              <>
                <ResultHero />
                <CorrectionPanel />
                <EvidenceTimeline />
                <RecordFooter />
              </>
            ) : (
              <div className="border-t border-ink pt-4" data-testid="investigation-hold">
                <p className="text-sm text-ink xl:hidden">
                  {dataMode === "live"
                    ? liveGateMessage(liveGate)
                    : awaitingRun
                      ? "Live is selected. No request has been sent, and demo records are not shown."
                      : showLoading
                        ? "Checking whether this investigation can be sent. Previous records stay hidden."
                        : showFault
                          ? "The read failed. The draft is still here. Demo records were not substituted."
                          : showUnavailable
                            ? "Live Centaur is not available for this run. Demo records are not shown."
                            : "No evidence is shown until a review loads."}
                </p>
                <p className="hidden text-sm text-ink xl:block">
                  {awaitingRun
                    ? "No records yet. The live status sits beside Run investigation."
                    : showLoading
                      ? "Checking whether this investigation can be sent. Previous records stay hidden."
                      : showFault
                        ? "The read failed. The explanation is beside Run investigation. Demo records were not substituted."
                        : showUnavailable
                          ? "Live Centaur is not available. The explanation is beside the run control."
                          : "No evidence is shown until a review loads."}
                </p>
                {showLoading ? (
                  <div className="mt-4 xl:hidden">
                    <LoadingState />
                  </div>
                ) : null}
                {showUnavailable ? (
                  <div className="mt-4 xl:hidden">
                    <UnavailableState />
                  </div>
                ) : null}
                {showFault ? (
                  <div className="mt-4 xl:hidden">
                    <ErrorState />
                  </div>
                ) : null}
              </div>
            )}
          </div>
          <div className="order-3 hidden min-w-0 xl:sticky xl:top-4 xl:block">
            {ready ? <SourceInspector /> : null}
          </div>
        </div>
        <div className="mt-14">
          <MethodologyPanel />
        </div>
      </main>
    </div>
  );
}
