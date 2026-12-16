import { useEffect, useRef, useState } from "react";
import { CLASSIFICATION_META } from "@/domain/classifications";
import { isAlreadyCounted, matchesEvidenceFilter, scopedEvidence, type EvidenceFilter } from "@/domain/evidence-view";
import { compareIso, formatIsoUtc } from "@/domain/time";
import type { EvidenceAnnotation } from "@/domain/types";
import { buttonGhost, buttonQuiet } from "@/components/by-then/controls";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

const FILTERS: { id: EvidenceFilter; label: string }[] = [
  { id: "all", label: "All reviewed records" },
  { id: "qualifying", label: "Qualifying evidence" },
  { id: "ineligible", label: "Ineligible actions" },
  { id: "later", label: "Later publications" },
  { id: "excluded", label: "Excluded evidence" },
];

type MarkKind = "qualifying" | "repeat" | "ineligible" | "later" | "excluded";

export function EvidenceTimeline() {
  const analysis = useAnalysis();
  const draft = useWorkspace((state) => state.draft);
  const selectedId = useWorkspace((state) => state.selectedId);
  const select = useWorkspace((state) => state.select);
  const toggleExcluded = useWorkspace((state) => state.toggleExcluded);
  const restoreAll = useWorkspace((state) => state.restoreAll);
  const excludedCount = useWorkspace((state) => state.excludedIds.length);
  const [filter, setFilter] = useState<EvidenceFilter>("all");
  const restoreRef = useRef<HTMLButtonElement>(null);
  const allFilterRef = useRef<HTMLButtonElement>(null);
  const pendingRow = useRef<string | null>(null);
  const analysisPresent = Boolean(analysis);
  const asset = analysis?.claim?.asset ?? draft.asset;
  const direction = analysis?.claim?.direction ?? draft.direction;
  const scoped = analysis ? scopedEvidence(analysis.evidence, asset, direction) : [];
  const rows = scoped.filter((item) => matchesEvidenceFilter(item, filter));

  const rowKey = rows.map((item) => item.recordId).join(",");

  useEffect(() => {
    const id = pendingRow.current;
    if (!id) return;
    pendingRow.current = null;
    if (document.querySelector(`[data-testid="exclude-${id}"]`)) return;
    const target = restoreRef.current ?? allFilterRef.current;
    target?.focus();
  }, [rowKey, excludedCount, filter, analysisPresent]);

  if (!analysis) return null;
  const cutoff = analysis.claim?.cutoffTime ?? null;
  const start = analysis.claim?.startTime ?? null;
  const end = analysis.claim?.reviewEndTime ?? null;
  const threshold =
    analysis.earliestWithheld || !analysis.explanation.thresholdPublicationTime
      ? null
      : analysis.explanation.thresholdPublicationTime;
  const scored =
    analysis.status !== "invalid_claim" &&
    (analysis.status !== "incomplete_coverage" || analysis.countIsLowerBound);
  let cutoffInserted = false;

  return (
    <section className="border-t border-ink pt-5" aria-labelledby="timeline-heading">
      <h2 id="timeline-heading" className="font-display text-2xl leading-none tracking-tight text-ink">
        Publication timeline
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted">
        Ordered by publication time. A report can sit inside the review and still fall after the cutoff. Those later
        disclosures do not support the earlier claim.
      </p>
      <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2" data-testid="timeline-markers">
        <Marker term="Review start" value={start ? formatIsoUtc(start) : "—"} />
        <Marker term="Claim cutoff" value={cutoff ? formatIsoUtc(cutoff) : "—"} />
        <Marker term="Review end" value={end ? formatIsoUtc(end) : "—"} />
        <Marker
          term="Decisive threshold publication"
          value={threshold ? formatIsoUtc(threshold) : analysis.earliestWithheld ? "Withheld" : "Not reached"}
        />
      </dl>
      {start && end ? <TimeRuler start={start} end={end} cutoff={cutoff} threshold={threshold} rows={scoped} /> : null}
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink">
        <li className="flex items-center gap-2">
          <span className="mark mark-qualifying" aria-hidden="true" /> Qualifying trader
        </li>
        <li className="flex items-center gap-2">
          <span className="mark mark-repeat" aria-hidden="true" /> Already counted
        </li>
        <li className="flex items-center gap-2">
          <span className="mark mark-ineligible" aria-hidden="true" /> Ineligible action
        </li>
        <li className="flex items-center gap-2">
          <span className="mark mark-later" aria-hidden="true" /> After the cutoff
        </li>
        <li className="flex items-center gap-2">
          <span className="mark mark-excluded" aria-hidden="true" /> Excluded from the calculation
        </li>
      </ul>
      <div className="mt-5 flex flex-wrap gap-x-1" role="group" aria-label="Evidence display filter">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            className={
              filter === item.id
                ? "min-h-11 border-b-2 border-ink px-3 text-sm font-medium text-ink"
                : "min-h-11 border-b border-transparent px-3 text-sm text-muted"
            }
            ref={item.id === "all" ? allFilterRef : undefined}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        This filter only hides rows. Exclude a source group to recompute the result. Exclusion does not change Centaur’s records and does not request more of them.
      </p>
      {analysis.countIsLowerBound ? (
        <p className="mt-3 text-sm text-ink">
          Records in hand are scored as a lower bound. The earliest supporting time is not claimed, and unread pages
          are not treated as an absence of activity.
        </p>
      ) : analysis.status === "incomplete_coverage" || analysis.status === "invalid_claim" ? (
        <p className="mt-3 text-sm text-ink">
          Records below are not scored. No definitive count or earliest time is being claimed.
        </p>
      ) : null}
      {rows.length === 0 ? (
        <p className="mt-5 text-sm text-ink">
          No records in this view for {asset} {direction}.
        </p>
      ) : (
        <ol className="mt-4 divide-y divide-line border-y border-line" data-testid="evidence-timeline">
          {rows.map((item) => {
            const showCutoff = scored && cutoff !== null && !cutoffInserted && compareIso(item.publicationTime, cutoff) > 0;
            if (showCutoff) cutoffInserted = true;
            return (
              <li key={item.recordId} className="grid">
                {showCutoff ? <CutoffMark cutoff={cutoff} /> : null}
                <EvidenceRow
                  item={item}
                  selected={selectedId === item.recordId}
                  decisive={threshold !== null && item.publicationTime === threshold && item.countsTowardDistinct}
                  onSelect={() => select(item.recordId)}
                  onToggle={() => {
                    pendingRow.current = item.recordId;
                    toggleExcluded(item.sourceGroupId);
                  }}
                />
              </li>
            );
          })}
          {scored && cutoff !== null && !cutoffInserted ? (
            <li>
              <CutoffMark cutoff={cutoff} />
            </li>
          ) : null}
        </ol>
      )}
      {excludedCount > 0 ? (
        <button type="button" ref={restoreRef} className={`${buttonQuiet} mt-4`} onClick={restoreAll}>
          Restore all excluded evidence
        </button>
      ) : null}
    </section>
  );
}

function TimeRuler({
  start,
  end,
  cutoff,
  threshold,
  rows,
}: {
  start: string;
  end: string;
  cutoff: string | null;
  threshold: string | null;
  rows: readonly EvidenceAnnotation[];
}) {
  const startMs = Date.parse(start);
  const endMs = Date.parse(end);
  const span = endMs - startMs;
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || span <= 0) return null;
  const place = (iso: string) => {
    const t = Date.parse(iso);
    if (!Number.isFinite(t)) return 0;
    return Math.min(100, Math.max(0, ((t - startMs) / span) * 100));
  };
  const cutoffPct = cutoff ? place(cutoff) : null;
  const thresholdPct =
    threshold && (cutoffPct === null || Math.abs(place(threshold) - cutoffPct) > 8) ? place(threshold) : null;

  return (
    <div className="mt-8" aria-hidden="true">
      <div className="relative h-20">
        <div className="absolute top-12 right-0 left-0 h-px bg-ink" />
        {cutoffPct !== null ? (
          <div className="absolute top-2 bottom-2 w-0.5 bg-ochre" style={{ left: `${cutoffPct}%` }}>
            <span
              className={`absolute top-0 whitespace-nowrap text-xs font-medium text-ink ${cutoffPct > 70 ? "-translate-x-full pr-2" : "pl-2"}`}
            >
              Cutoff
            </span>
          </div>
        ) : null}
        {thresholdPct !== null ? (
          <div className="absolute top-7 bottom-3 w-px bg-ink" style={{ left: `${thresholdPct}%` }} />
        ) : null}
        {rows.map((item) => (
          <span
            key={item.recordId}
            className={`mark absolute top-10 -translate-x-1/2 ${markClass(markKind(item))}`}
            style={{ left: `${place(item.publicationTime)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function markKind(item: EvidenceAnnotation): MarkKind {
  if (item.excluded) return "excluded";
  if (item.inReviewWindow && !item.withinCutoff) return "later";
  if (item.countsTowardDistinct) return "qualifying";
  if (item.classification === "second_qualifying_report") return "repeat";
  return "ineligible";
}

function markClass(kind: MarkKind): string {
  if (kind === "qualifying") return "mark-qualifying";
  if (kind === "repeat") return "mark-repeat";
  if (kind === "later") return "mark-later";
  if (kind === "excluded") return "mark-excluded";
  return "mark-ineligible";
}

function Marker({ term, value }: { term: string; value: string }) {
  return (
    <div className="border-t border-line pt-2">
      <dt className="text-muted">{term}</dt>
      <dd className="mt-1 text-ink tabular-nums">{value}</dd>
    </div>
  );
}

function CutoffMark({ cutoff }: { cutoff: string }) {
  return (
    <p className="flex items-center gap-3 py-3 text-xs font-medium tracking-wide text-ink uppercase" data-testid="cutoff-mark">
      <span className="h-px flex-1 bg-ochre" aria-hidden="true" />
      Evaluation cutoff {formatIsoUtc(cutoff)}
      <span className="h-px flex-1 bg-ochre" aria-hidden="true" />
    </p>
  );
}

function EvidenceRow({
  item,
  selected,
  decisive,
  onSelect,
  onToggle,
}: {
  item: EvidenceAnnotation;
  selected: boolean;
  decisive: boolean;
  onSelect: () => void;
  onToggle: () => void;
}) {
  const classification = CLASSIFICATION_META[item.classification]?.label ?? "Unresolved classification";
  const published = formatIsoUtc(item.publicationTime);
  const event = item.reportedEventTime ? formatIsoUtc(item.reportedEventTime) : "Unknown";
  const kind = markKind(item);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selected || !panelRef.current) return;
    if (!window.matchMedia("(max-width: 1279px)").matches) return;
    panelRef.current.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <div className={`py-3 ${selected ? "bg-primary-bg" : ""}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <button
          type="button"
          className="min-h-11 text-left"
          onClick={onSelect}
          aria-expanded={selected}
          data-testid={`inspect-${item.recordId}`}
        >
          <span className="flex items-center gap-2 text-sm font-medium text-ink tabular-nums">
            <span className={`mark ${markClass(kind)}`} aria-hidden="true" />
            Published {published}
            {item.excluded ? " — excluded" : ""}
            {decisive ? " — decisive threshold publication" : ""}
          </span>
          <span className={`mt-1 block text-sm text-ink ${item.excluded ? "line-through decoration-graphite" : ""}`}>
            Trader {item.traderId} · {classification}
          </span>
          <span className="mt-1 block text-sm text-muted">Reported event {event}. Not used as the eligibility clock.</span>
        </button>
        <button
          type="button"
          className={`${buttonGhost} shrink-0`}
          onClick={onToggle}
          aria-label={`${item.excluded ? "Restore" : "Exclude"} source group ${item.sourceGroupId}, published ${published}`}
          data-testid={`exclude-${item.recordId}`}
        >
          {item.excluded ? "Restore to calculation" : "Exclude from calculation"}
        </button>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <li>{item.fictional ? "Fictional record" : "Centaur record"}</li>
        {item.flags.map((flag) => (
          <li key={flag.id}>{flag.label}</li>
        ))}
        <li>{item.countsTowardDistinct ? "Counts toward the result" : isAlreadyCounted(item) ? "Already counted" : "Does not count"}</li>
      </ul>
      {selected ? (
        <div ref={panelRef} className="mt-3 border-l-2 border-ink py-1 pl-3 xl:hidden" data-testid="inline-inspector">
          <p className="text-sm text-ink">{item.reason}</p>
          <p className="mt-2 text-sm text-muted">
            {item.excluded ? "Manually excluded from this session." : "No manual exclusion."}{" "}
            {item.countsTowardDistinct
              ? "Counts toward the result."
              : isAlreadyCounted(item)
                ? "Already counted. Eligible report, not another trader id."
                : "Does not count toward the result."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
