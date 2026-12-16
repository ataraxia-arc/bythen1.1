import { buttonPrimary } from "@/components/by-then/controls";
import { useWorkspace } from "@/state/workspace-store";

export function LoadingState() {
  const mode = useWorkspace((state) => state.dataMode);
  const readFault = useWorkspace((state) => state.readFault);
  return (
    <section className="border-t border-ink pt-4" aria-live="polite" data-testid="loading-state">
      <h2 className="font-display text-2xl leading-none text-ink">
        {readFault ? "Checking a failed read" : mode === "live" ? "Retrieving records" : "Loading the engineering fixture"}
      </h2>
      <p className="mt-3 max-w-xl text-sm text-muted">
        {readFault
          ? "This development check throws on purpose. No records are loaded while it runs."
          : mode === "live"
            ? "Authentic Centaur records are being retrieved. A previous result is hidden until this read finishes."
            : "Preparing the engineering fixture. It is labeled fictional and is not a Centaur feed."}
      </p>
    </section>
  );
}

export function UnavailableState() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const message = snapshot.state === "unavailable" ? snapshot.message : "Live integration is unavailable.";
  return (
    <section className="border-t border-ink pt-4" data-testid="unavailable-state">
      <h2 className="font-display text-2xl leading-none text-ink">This investigation was not retrieved</h2>
      <p className="mt-3 max-w-xl text-sm text-ink">{message}</p>
      <p className="mt-2 max-w-xl text-sm text-muted">No substitute records are shown. The claim you entered is still here.</p>
    </section>
  );
}

export function ErrorState() {
  const snapshot = useWorkspace((state) => state.snapshot);
  const load = useWorkspace((state) => state.load);
  const message =
    snapshot.state === "error"
      ? snapshot.message
      : snapshot.state === "ready"
        ? "These records were refused because their provenance does not match a Centaur review."
        : "The records could not be loaded.";
  return (
    <section className="border-t border-clay pt-4" data-testid="error-state">
      <h2 className="font-display text-2xl leading-none text-ink">The read failed</h2>
      <p className="mt-3 max-w-xl text-sm text-ink">{message}</p>
      <p className="mt-2 max-w-xl text-sm text-muted">
        No substitute records are shown. Authorization failures are not retried automatically.
      </p>
      <button type="button" className={`${buttonPrimary} mt-4`} onClick={() => void load()}>
        Retry this investigation
      </button>
    </section>
  );
}
