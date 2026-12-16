import { proposeCorrections } from "@/domain/analyze";
import { formatIsoUtc } from "@/domain/time";
import { buttonPrimary, buttonQuiet } from "@/components/by-then/controls";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

export function CorrectionPanel() {
  const analysis = useAnalysis();
  const lockMode = useWorkspace((state) => state.lockMode);
  const notice = useWorkspace((state) => state.correctionNotice);
  const keepTime = useWorkspace((state) => state.keepTime);
  const keepCount = useWorkspace((state) => state.keepCount);
  const unlock = useWorkspace((state) => state.unlock);
  if (!analysis) return null;

  const proposal = proposeCorrections(analysis);
  const nextCutoff = proposal.keepCount.nextCutoff ? formatIsoUtc(proposal.keepCount.nextCutoff) : null;

  return (
    <section className="border-t border-ink pt-5" aria-labelledby="correction-heading">
      <h2 id="correction-heading" className="font-display text-3xl leading-none tracking-tight text-ink">
        Correct the claim
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Keep the cutoff when you want the count the reviewed evidence can support at that time. Keep the count when
        you want the earliest publication that reaches the requested minimum. One value changes. The other stays.
      </p>
      <div className="mt-5 grid md:grid-cols-2">
        <article className={`border-t-2 p-4 ${lockMode === "time" ? "border-ochre bg-primary-bg" : "border-line"}`}>
          <h3 className="font-display text-2xl text-ink">Keep the cutoff</h3>
          <p className="mt-2 text-sm text-muted">{proposal.keepTime.message}</p>
          <button
            type="button"
            className={`${buttonPrimary} mt-4 w-full sm:w-auto`}
            aria-pressed={lockMode === "time"}
            disabled={!proposal.keepTime.available}
            onClick={keepTime}
          >
            {proposal.keepTime.nextCount ? `Keep cutoff — use ${proposal.keepTime.nextCount} traders` : "Keep cutoff"}
          </button>
        </article>
        <article className={`border-t-2 p-4 md:border-l md:border-l-line ${lockMode === "count" ? "border-ochre bg-primary-bg" : "border-line"}`}>
          <h3 className="font-display text-2xl text-ink">Keep the count</h3>
          <p className="mt-2 text-sm text-muted">{proposal.keepCount.message}</p>
          {proposal.keepCount.nextCutoff ? (
            <p className="mt-2 text-sm text-ink tabular-nums">Earliest publication: {formatIsoUtc(proposal.keepCount.nextCutoff)}</p>
          ) : null}
          <button
            type="button"
            className={`${buttonPrimary} mt-4 w-full sm:w-auto`}
            aria-pressed={lockMode === "count"}
            disabled={!proposal.keepCount.available}
            onClick={keepCount}
          >
            {nextCutoff ? `Keep count — move cutoff to ${nextCutoff}` : "Keep count"}
          </button>
        </article>
      </div>
      {lockMode !== "none" ? (
        <button type="button" className={`${buttonQuiet} mt-4`} onClick={unlock}>
          Unlock {lockMode === "time" ? "trader count" : "cutoff"}
        </button>
      ) : null}
      {notice ? (
        <p className="mt-4 border-l-2 border-clay bg-clay-bg px-3 py-2 text-sm text-ink" data-testid="correction-notice">
          {notice}
        </p>
      ) : null}
    </section>
  );
}
