import { phaseLabel, investigationPhase } from "@/domain/investigation";
import { liveGateMessage } from "@/domain/live-gate";
import { isAnalyzableSnapshot } from "@/domain/providers";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";
import type { DataMode } from "@/domain/types";

export function HeaderBar() {
  const dataMode = useWorkspace((state) => state.dataMode);
  const setDataMode = useWorkspace((state) => state.setDataMode);
  const liveGate = useWorkspace((state) => state.liveGate);
  const gateKnown = liveGate === "no-key" || liveGate === "hosted-off" || liveGate === "no-quota";

  return (
    <header className="border-b border-ink bg-bg">
      <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <BrandMark />
          <p className="font-display text-3xl leading-none tracking-tight text-ink italic">by then</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <fieldset>
            <legend className="sr-only">Data mode</legend>
            <div className="flex border border-ink">
              <ModeButton mode="fixture" current={dataMode} onSelect={setDataMode} label="Demo" />
              <ModeButton mode="live" current={dataMode} onSelect={setDataMode} label="Live" />
            </div>
          </fieldset>
          <a className="min-h-11 text-sm font-medium text-ink underline-offset-4 hover:underline" href="#methodology">
            Methodology
          </a>
        </div>
      </div>
      {gateKnown ? (
        <p className="px-4 pb-3 text-sm text-ink sm:px-6 lg:px-8" data-testid="live-gate">
          {liveGateMessage(liveGate)}
        </p>
      ) : null}
      <DataStrip />
    </header>
  );
}

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
      <rect width="32" height="32" className="fill-ink" />
      <rect x="5" y="13" width="8" height="6" className="fill-ivory" />
      <rect x="16" y="4" width="1.5" height="24" className="fill-ochre" />
      <rect x="21" y="13" width="6" height="6" className="stroke-ivory" strokeWidth="1.5" />
    </svg>
  );
}

function ModeButton({
  mode,
  current,
  onSelect,
  label,
}: {
  mode: DataMode;
  current: DataMode;
  onSelect: (mode: DataMode) => void;
  label: string;
}) {
  const selected = mode === current;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(mode)}
      className={
        selected
          ? "min-h-11 min-w-20 bg-ink px-4 text-sm font-medium text-primary-fg"
          : "min-h-11 min-w-20 bg-paper px-4 text-sm font-medium text-ink"
      }
    >
      {label}
    </button>
  );
}

function DataStrip() {
  const mode = useWorkspace((state) => state.dataMode);
  const snapshot = useWorkspace((state) => state.snapshot);
  const readFault = useWorkspace((state) => state.readFault);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  const analysis = useAnalysis();
  const phase = investigationPhase({
    awaitingRun,
    snapshot,
    analysis,
    refused: snapshot.state === "ready" && !isAnalyzableSnapshot(snapshot),
  });
  const label = phaseLabel(phase, analysis?.evidence.length ?? 0);

  if (awaitingRun) {
    return (
      <p className="bg-ink px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Live Centaur is selected. No request has been sent. Demo records are not shown.
      </p>
    );
  }
  if (snapshot.state === "error" || readFault) {
    return (
      <p className="bg-clay px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. The read failed. Demo records are not being shown in its place.
      </p>
    );
  }
  if (snapshot.state === "loading" && mode === "live") {
    return (
      <p className="bg-ink px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Checking admission. No records are shown until the server accepts the investigation.
      </p>
    );
  }
  if (snapshot.state === "ready" && snapshot.mode === "live") {
    return (
      <p className="bg-ink px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Centaur feed. Counts use retrieved publication times. Source text is not stored. This is not the demo fixture.
      </p>
    );
  }
  if (mode === "live" || snapshot.state === "unavailable") {
    return (
      <p className="bg-clay px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
        {label}. Live Centaur is unavailable. Demo records are not being shown in its place.
      </p>
    );
  }
  return (
    <p className="bg-ink px-4 py-2 text-sm text-primary-fg sm:px-6 lg:px-8" data-testid="data-mode-strip">
      {label}. Demo data. Every record in this workbench is fictional. Nothing here comes from Centaur.
    </p>
  );
}
