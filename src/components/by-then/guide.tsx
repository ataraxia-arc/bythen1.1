import { useState } from "react";
import { buttonPrimary, buttonQuiet } from "@/components/by-then/controls";
import { useWorkspace } from "@/state/workspace-store";

const STORAGE_KEY = "bythen.guide.dismissed";

const STEPS = [
  "By Then asks what the reviewed records supported by a cutoff. It does not predict a price.",
  "The requested count is distinct tracked trader IDs. A second report for the same id does not add another one.",
  "Publication time decides. A report published after the cutoff cannot support the earlier claim.",
  "Keep cutoff rewrites the count. Keep count moves the cutoff to the earliest publication that reaches it.",
  "This demonstration is fictional traders A–F. They are not Centaur accounts, and they are not live events.",
];

export function Guide() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const setDataMode = useWorkspace((state) => state.setDataMode);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* The guide can still be closed for this page view. */
    }
  }

  if (!open) {
    return (
      <p className="text-sm text-muted">
        <button
          type="button"
          className="inline-flex min-h-11 items-center font-medium text-ink underline-offset-4 hover:underline"
          onClick={() => {
            setStep(0);
            setOpen(true);
          }}
        >
          Open the guided demonstration
        </button>
      </p>
    );
  }

  return (
    <section className="border-t border-line pt-3" data-testid="guide">
      <h2 className="text-sm font-medium text-ink">Guided demonstration</h2>
      <p className="mt-2 text-sm text-ink">{STEPS[step]}</p>
      <p className="mt-1 text-sm text-muted">
        {step + 1} of {STEPS.length}. The walkthrough does not treat the fixture as a Centaur feed.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={buttonQuiet} onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
          Back
        </button>
        <button
          type="button"
          className={buttonQuiet}
          onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))}
          disabled={step === STEPS.length - 1}
        >
          Next
        </button>
        <button
          type="button"
          className={buttonPrimary}
          onClick={() => {
            setDataMode("fixture");
            dismiss();
          }}
        >
          Use the canonical fictional example
        </button>
        <button type="button" className={buttonQuiet} onClick={dismiss}>
          Dismiss
        </button>
      </div>
    </section>
  );
}
