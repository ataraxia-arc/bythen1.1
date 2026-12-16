import { phaseLabel, investigationPhase } from "@/domain/investigation";
import { liveGateMessage } from "@/domain/live-gate";
import { isAnalyzableSnapshot } from "@/domain/providers";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

export function HeaderBar() {
  const liveGate = useWorkspace((state) => state.liveGate);
  const dataMode = useWorkspace((state) => state.dataMode);
  const blocked = liveGate === "no-key" || liveGate === "hosted-off" || liveGate === "no-quota";

  return (
    <header className="border-b border-ink bg-bg">
      <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#investigation" className="flex items-center gap-3">
          <BrandMark />
          <p className="font-display text-3xl leading-none tracking-tight text-ink italic">by then</p>
        </a>
        <a className="inline-flex min-h-11 items-center text-sm font-medium text-ink underline-offset-4 hover:underline" href="#methodology">
          Methodology
        </a>
      </div>
      {dataMode === "fixture" ? (
        <p className="px-4 pb-3 text-sm text-ink sm:px-6 lg:px-8" data-testid="live-gate">
          Engineering fixture. These records are fictional and are not a Centaur feed.
        </p>
      ) : blocked ? (
        <p className="px-4 pb-3 text-sm text-ink sm:px-6 lg:px-8" data-testid="live-gate">
          {liveGateMessage(liveGate)}
        </p>
      ) : null}
      <Provenance />
    </header>
  );
}

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" className="fill-ink" />
      <rect x="5" y="13" width="8" height="6" className="fill-ivory" />
      <rect x="16" y="4" width="1.5" height="24" className="fill-ochre" />
      <rect x="21" y="13" width="6" height="6" className="stroke-ivory" fill="none" strokeWidth="1.5" />
    </svg>
  );
}

function Provenance() {
  const mode = useWorkspace((state) => state.dataMode);
  const snapshot = useWorkspace((state) => state.snapshot);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  const analysis = useAnalysis();
  const phase = investigationPhase({
    awaitingRun,
    snapshot,
    analysis,
    refused: snapshot.state === "ready" && !isAnalyzableSnapshot(snapshot),
  });
  const label = phaseLabel(phase, analysis?.evidence.length ?? 0);

  if (awaitingRun || snapshot.state === "unavailable") return null;
  if (snapshot.state === "loading" && mode === "live") {
    return (
      <p className="border-t border-line px-4 py-2 text-sm text-ink sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Authentic records are being requested. Nothing is shown until the server accepts the investigation.
      </p>
    );
  }
  if (snapshot.state === "error") {
    return (
      <p className="border-t border-clay bg-clay-bg px-4 py-2 text-sm text-ink sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. The read failed. No substitute records are shown.
      </p>
    );
  }
  if (snapshot.state === "ready" && snapshot.mode === "live") {
    return (
      <p className="border-t border-line px-4 py-2 text-sm text-ink sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Centaur feed. Counts use retrieved publication times. This is not a price and not the whole market.
      </p>
    );
  }
  if (mode === "fixture" && snapshot.state === "ready") {
    return (
      <p className="border-t border-line px-4 py-2 text-sm text-ink sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Engineering fixture only.
      </p>
    );
  }
  return null;
}
