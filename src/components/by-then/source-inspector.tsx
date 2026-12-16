import { CLASSIFICATION_META } from "@/domain/classifications";
import { formatIsoFull, formatIsoUtc } from "@/domain/time";
import { buttonQuiet } from "@/components/by-then/controls";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

export function SourceInspector() {
  const analysis = useAnalysis();
  const selectedId = useWorkspace((state) => state.selectedId);
  const toggleExcluded = useWorkspace((state) => state.toggleExcluded);
  const select = useWorkspace((state) => state.select);
  const snapshot = useWorkspace((state) => state.snapshot);
  if (!analysis) return null;

  const item = analysis.evidence.find((record) => record.recordId === selectedId) ?? null;
  const resolved =
    snapshot.state === "ready" ? snapshot.coverage.resolvedAssets?.find((asset) => asset.symbol === item?.asset) : null;

  return (
    <section className="border-t border-ink pt-5" aria-labelledby="inspector-heading">
      <h2 id="inspector-heading" className="font-display text-2xl leading-none tracking-tight text-ink">
        Inspector
      </h2>
      <div className="mt-5">
        {item === null ? (
          <p className="text-sm text-muted">
            Select a publication to read why it counts, why it does not, or why it falls after the cutoff. Normalized
            evidence can be inspected even when the original post is not linked.
          </p>
        ) : (
          <div data-testid="source-inspector">
            <p className="border-l-2 border-ink py-1 pl-3 text-sm text-ink">
              {item.fictional ? "Fictional record. Not a Centaur source." : "Centaur record. The original post is not linked."}
            </p>
            <dl className="mt-4 grid gap-4 text-sm">
              <Row label="Why it is treated this way" value={item.reason} />
              <Row
                label="Relationship to the cutoff"
                value={
                  analysis.claim
                    ? `${item.inReviewWindow ? "Inside the review" : "Outside the review"}. ${item.withinCutoff ? "At or before the cutoff" : "After the cutoff, so it cannot support the earlier claim"}. Cutoff ${formatIsoUtc(analysis.claim.cutoffTime)}.`
                    : "The claim is not valid, so cutoff membership is not scored."
                }
              />
              <Row
                label="Manual exclusion"
                value={item.excluded ? "Manually excluded from this session" : "No manual exclusion"}
              />
              <Row
                label="Score"
                value={
                  item.countsTowardDistinct
                    ? "Counts toward the result"
                    : item.flags.some((flag) => flag.id === "duplicate_trader_contribution")
                      ? "Already counted. Eligible report, not another trader id."
                      : "Does not count toward the result"
                }
              />
              <Row label="Trader" value={`Trader ${item.traderId}`} />
              <Row label="Classification" value={CLASSIFICATION_META[item.classification]?.label ?? "Unresolved classification"} />
              <Row label="Published" value={formatIsoFull(item.publicationTime)} />
              <Row
                label="Other event time"
                value={
                  item.reportedEventTime
                    ? `${formatIsoFull(item.reportedEventTime)}. Not a verified execution, and not the eligibility clock.`
                    : "Not stored. Centaur timeOfEvent is a documented price-request time, not a verified execution timestamp."
                }
              />
              <Row label="Asset and direction" value={resolved ? `${item.asset} ${item.direction} · directory id ${resolved.id}` : `${item.asset} ${item.direction}`} />
              <Row label="Record" value={item.recordId} mono />
              <Row label="Source group" value={item.sourceGroupId} mono />
            </dl>
            <div className="mt-4">
              <p className="text-sm text-muted">Provider flags</p>
              <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink">
                {item.flags.map((flag) => (
                  <li key={flag.id}>{flag.label}</li>
                ))}
              </ul>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted">Limits of this record</p>
              <ul className="mt-1 grid gap-1 text-sm text-ink">
                {item.limitations.map((limitation) => (
                  <li key={limitation}>{limitation}</li>
                ))}
              </ul>
            </div>
            <p className="mt-4 text-sm text-muted">
              {item.fictional
                ? "The original post is not linked. The demo fixture does not invent social-media posts, account identities, or URLs."
                : "The result can be inspected at this normalized record. The original post is not linked. Source text and source URLs are not retained, and a URL is not reconstructed."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={buttonQuiet} onClick={() => toggleExcluded(item.sourceGroupId)}>
                {item.excluded ? "Restore this source group" : "Exclude this source group"}
              </button>
              <button type="button" className={buttonQuiet} onClick={() => select(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border-t border-line pt-2">
      <dt className="text-muted">{label}</dt>
      <dd className={`mt-1 text-ink break-words ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}
