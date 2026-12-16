import { buttonPrimary, buttonQuiet } from "@/components/by-then/controls";
import { useWorkspace } from "@/state/workspace-store";

export function LoadingState() {
  const mode = useWorkspace((state) => state.dataMode);
  const readFault = useWorkspace((state) => state.readFault);
  return (
    <section className="border-t border-ink pt-4" aria-live="polite" data-testid="loading-state">
      <h2 className="font-display text-2xl leading-none text-ink">
        {readFault ? "Checking a failed read" : mode === "live" ? "Checking admission" : "Loading the demonstration"}
      </h2>
      <p className="mt-3 max-w-xl text-sm text-muted">
        {readFault
          ? "This development check throws on purpose. Demo records are not loaded while it runs."
          : mode === "live"
            ? "The server has not confirmed that this investigation was admitted. Nothing is shown as retrieved until it is."
            : "Preparing the fictional fixture. These records will be labeled as demo data."}
      </p>
    </section>
  );
}

export function UnavailableState() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const setDataMode = useWorkspace((state) => state.setDataMode);
  const message = snapshot.state === "unavailable" ? snapshot.message : "Live integration is unavailable.";
  return (
    <section className="border-t-2 border-clay bg-clay-bg px-4 py-4" data-testid="unavailable-state">
      <h2 className="font-display text-2xl leading-none text-ink">Live Centaur is not connected</h2>
      <p className="mt-3 max-w-xl text-sm text-ink">{message}</p>
      <p className="mt-2 max-w-xl text-sm text-muted">Demo records are not being shown in its place.</p>
      <button type="button" className={`${buttonQuiet} mt-4`} onClick={() => setDataMode("fixture")}>
        Return to demo data
      </button>
    </section>
  );
}

export function ErrorState() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const load = useWorkspace((state) => state.load);
  const returnToDemo = useWorkspace((state) => state.returnToDemo);
  const message =
    snapshot.state === "error"
      ? snapshot.message
      : snapshot.state === "ready"
        ? "These records were refused because their provenance does not match the selected data mode."
        : "The records could not be loaded.";
  return (
    <section className="border-t-2 border-clay bg-clay-bg px-4 py-4" data-testid="error-state">
      <h2 className="font-display text-2xl leading-none text-ink">The read failed</h2>
      <p className="mt-3 max-w-xl text-sm text-ink">{message}</p>
      <p className="mt-2 max-w-xl text-sm text-muted">
        No substitute records are shown. A failed read is not filled with the demo fixture. Authorization failures are not retried automatically.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className={buttonPrimary} onClick={() => void load()}>
          Retry
        </button>
        <button type="button" className={buttonQuiet} onClick={returnToDemo}>
          Return to demo data
        </button>
      </div>
    </section>
  );
}
