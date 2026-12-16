import { useEffect, useState } from "react";
import { AccumulationChart } from "@/components/by-then/accumulation-chart";
import { ClaimComposer } from "@/components/by-then/claim-composer";
import { CorrectionPanel } from "@/components/by-then/correction-panel";
import { EvidenceTimeline } from "@/components/by-then/evidence-timeline";
import { Guide } from "@/components/by-then/guide";
import { HeaderBar } from "@/components/by-then/header-bar";
import { MethodologyPanel } from "@/components/by-then/methodology-panel";
import { SourceInspector } from "@/components/by-then/source-inspector";
import { ErrorState, LoadingState, UnavailableState } from "@/components/by-then/status-views";
import { RecordFooter, ResultHero } from "@/components/by-then/verification-panel";
import { engineFixtureEnabled } from "@/domain/fault-hook";
import { liveGateMessage } from "@/domain/live-gate";
import { isAnalyzableSnapshot } from "@/domain/providers";
import { useWorkspace } from "@/state/workspace-store";

export function Workspace() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const armRecentWindow = useWorkspace((state) => state.armRecentWindow);
  const refreshLiveGate = useWorkspace((state) => state.refreshLiveGate);
  const setDataMode = useWorkspace((state) => state.setDataMode);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  const windowStale = useWorkspace((state) => state.windowStale);
  const liveGate = useWorkspace((state) => state.liveGate);
  const dataMode = useWorkspace((state) => state.dataMode);

  useEffect(() => {
    if (engineFixtureEnabled(import.meta.env.DEV, window.location.search)) {
      setDataMode("fixture");
      return;
    }
    armRecentWindow();
    void refreshLiveGate();
  }, [armRecentWindow, refreshLiveGate, setDataMode]);

  const ready = isAnalyzableSnapshot(snapshot) && !awaitingRun && !windowStale;
  const refused = snapshot.state === "ready" && !isAnalyzableSnapshot(snapshot);
  const showFault = !awaitingRun && (snapshot.state === "error" || refused);
  const showUnavailable = !awaitingRun && snapshot.state === "unavailable";
  const showLoading = !awaitingRun && snapshot.state === "loading";
  const [editClaim, setEditClaim] = useState(false);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <HeaderBar />
      <main id="investigation" className="mx-auto w-full max-w-[90rem] px-4 py-8 sm:px-6 lg:px-8">
        <p className="font-display text-sm tracking-wide text-muted italic">Temporal evidence</p>
        <h1 className="mt-2 max-w-3xl font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
          What did the evidence support, by then?
        </h1>
        <div className="mt-4 max-w-2xl">
          <Guide />
        </div>

        {ready ? (
          <div className="mt-10 grid items-start gap-x-12 gap-y-10 xl:grid-cols-[22rem_minmax(0,1fr)_18rem]">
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
              </div>
            </div>
            <div className="order-1 grid min-w-0 gap-12 xl:order-2">
              <ResultHero />
              <AccumulationChart />
              <CorrectionPanel />
              <EvidenceTimeline />
              <RecordFooter />
            </div>
            <div className="order-3 hidden min-w-0 xl:sticky xl:top-4 xl:block">
              <SourceInspector />
            </div>
          </div>
        ) : (
          <div className="mt-10 grid max-w-3xl gap-8">
            <ClaimComposer />
            <section className="border-t border-line pt-4" data-testid="investigation-hold">
              <p className="text-sm text-ink">
                {dataMode === "fixture"
                  ? "No evidence is shown until the engineering fixture loads."
                  : awaitingRun
                    ? liveGateMessage(liveGate)
                    : showLoading
                      ? "Authentic records are being retrieved. Nothing is invented while you wait."
                      : showFault
                        ? "The read failed. The draft is still here. No substitute records were added."
                        : showUnavailable
                          ? "Live Centaur is not available for this run. No substitute records are shown."
                          : "No evidence is shown until you run an investigation."}
              </p>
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
            </section>
          </div>
        )}
        <div className="mt-16">
          <MethodologyPanel />
        </div>
      </main>
    </div>
  );
}
