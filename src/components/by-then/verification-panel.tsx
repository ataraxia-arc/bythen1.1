import { useEffect, useRef, useState } from "react";
import { formatIsoUtc } from "@/domain/time";
import { buildShareText, copyAcknowledgement, resultAnnouncement, resultLead, scoredClaimLine } from "@/domain/result-copy";
import type { AnalysisResult, EvidenceStatus } from "@/domain/types";
import { buttonQuiet } from "@/components/by-then/controls";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

type ResultModel = {
  analysis: AnalysisResult;
  observed: string;
  observedFigure: string;
  lowerBound: boolean;
  traders: string;
  coverageLabel: string;
  definitiveWithheld: boolean;
  shareText: string;
  resolvedLine: string | null;
  directoryNote: string;
};

function useResultModel(): ResultModel | null {
  const analysis = useAnalysis();
  const snapshot = useWorkspace((state) => state.snapshot);
  const draft = useWorkspace((state) => state.draft);
  const excludedIds = useWorkspace((state) => state.excludedIds);
  if (!analysis || snapshot.state !== "ready") return null;

  const definitiveWithheld =
    analysis.status === "invalid_claim" || (analysis.status === "incomplete_coverage" && !analysis.countIsLowerBound);
  const traders =
    analysis.qualifyingTraderIds.length > 0
      ? analysis.qualifyingTraderIds.map((id) => `Trader ${id}`).join(", ")
      : "None";
  const lowerBound = Boolean(analysis.countIsLowerBound && analysis.observedDistinctCount !== null);
  const observedFigure =
    definitiveWithheld || analysis.observedDistinctCount === null ? "—" : String(analysis.observedDistinctCount);
  const observed = lowerBound ? `At least ${analysis.observedDistinctCount}` : observedFigure;
  const coverageLabel = analysis.coverage.complete
    ? snapshot.coverage.mode === "fixture"
      ? "Complete for this fixture window"
      : "Complete for the retrieved feed"
    : "Incomplete";
  const resolved = snapshot.coverage.resolvedAssets?.find((asset) => asset.symbol === draft.asset) ?? null;
  const shareText = buildShareText({
    draft,
    analysis,
    origin: snapshot.provenance.origin,
    excludedCount: excludedIds.length,
    excludedIds,
    retrievedAt: snapshot.coverage.retrieval?.retrievedAt ?? null,
  });

  return {
    analysis,
    observed,
    observedFigure,
    lowerBound,
    traders,
    coverageLabel,
    definitiveWithheld,
    shareText,
    resolvedLine: resolved
      ? `Directory id resolved for ${resolved.symbol}: ${resolved.id}. This is the id returned for this read, not a remembered constant.`
      : null,
    directoryNote:
      snapshot.coverage.mode === "centaur"
        ? resolved
          ? ""
          : `No directory id was returned for ${draft.asset}. One is not guessed from older notes.`
        : "This engineering fixture has no Centaur directory id.",
  };
}

export function ResultHero() {
  const model = useResultModel();
  const lockMode = useWorkspace((state) => state.lockMode);
  const select = useWorkspace((state) => state.select);
  const seen = useRef<string | null>(null);
  const [pulse, setPulse] = useState(false);

  const observedKey = model ? `${model.analysis.observedDistinctCount ?? "x"}|${model.analysis.earliestSupportedTime ?? "none"}` : null;

  useEffect(() => {
    if (observedKey === null) return;
    if (seen.current === null) {
      seen.current = observedKey;
      return;
    }
    if (seen.current === observedKey) return;
    seen.current = observedKey;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), 240);
    return () => window.clearTimeout(timer);
  }, [observedKey]);

  if (!model) return null;
  const { analysis } = model;
  const lead = resultLead(analysis);
  const claimLine = scoredClaimLine(analysis);
  const countEmphasis = lockMode === "time" || pulse;
  const decisiveId = analysis.explanation.thresholdRecordId;

  return (
    <section className="border-t border-ink pt-5" aria-labelledby="result-heading">
      <h2 id="result-heading" className="sr-only">
        The result
      </h2>
      {claimLine ? (
        <p className="max-w-2xl text-base leading-snug text-ink" data-testid="visible-claim">
          {claimLine}
        </p>
      ) : null}
      <p
        className="mt-3 font-display text-4xl leading-tight tracking-tight text-ink tabular-nums sm:text-5xl"
        data-testid="result-lead"
      >
        <span className={countEmphasis ? "numeral-emphasis" : ""} data-testid="observed-count">
          {lead.headline}
        </span>
      </p>
      <p className="mt-2 max-w-2xl text-lg text-ink tabular-nums" data-testid="result-support">
        {lead.support}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {requestedPhrase(analysis.requestedCount)} Not a fixed population, volume, or profit.
      </p>
      <p
        className={`mt-4 max-w-2xl border-l-2 py-1 pl-4 text-base text-ink ${tone(analysis.status)}`}
        data-testid="evidence-status"
        role="status"
        aria-live="polite"
      >
        {resultAnnouncement(analysis)}
      </p>
      {decisiveId ? (
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-ink underline-offset-4 hover:underline"
          onClick={() => {
            select(decisiveId);
            window.requestAnimationFrame(() => {
              document.querySelector("[data-testid=inline-inspector]")?.scrollIntoView({ block: "nearest" });
            });
          }}
        >
          Inspect the decisive publication
        </button>
      ) : null}
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Metric label="Requested minimum" value={analysis.requestedCount === null ? "—" : String(analysis.requestedCount)} testId="requested-count" />
        <Metric
          label="Selected cutoff"
          value={analysis.claim ? formatIsoUtc(analysis.claim.cutoffTime) : "—"}
          testId="selected-cutoff"
          emphasis={lockMode === "count"}
        />
        <Metric label="Qualifying trader IDs by cutoff" value={model.definitiveWithheld ? "—" : model.traders} testId="qualifying-traders" />
        <Metric
          label="Earliest supported publication"
          value={
            analysis.earliestWithheld
              ? "Withheld"
              : analysis.earliestSupportedTime
                ? formatIsoUtc(analysis.earliestSupportedTime)
                : "None in review"
          }
          testId="earliest-time"
        />
        <Metric label="Review coverage" value={model.coverageLabel} testId="coverage-status" />
        <Metric
          label="Records reviewed"
          value={String(analysis.evidence.length)}
          testId="reviewed-count"
        />
      </dl>
      {analysis.earliestWithheldReason ? <p className="mt-4 max-w-2xl text-sm text-muted">{analysis.earliestWithheldReason}</p> : null}
      {!analysis.coverage.complete ? (
        <ul className="mt-4 grid max-w-2xl gap-1 text-sm text-ink">
          {analysis.coverage.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 max-w-2xl text-sm" data-testid="analysis-explanation">
        <p className="text-ink">{analysis.explanation.scope}</p>
        {!analysis.earliestWithheld && analysis.explanation.thresholdPublicationTime ? (
          <p className="mt-2 text-ink" data-testid="threshold-publication">
            The requested threshold is first reached at {formatIsoUtc(analysis.explanation.thresholdPublicationTime)}
            {analysis.explanation.thresholdRecordId ? ` (record ${analysis.explanation.thresholdRecordId})` : ""}.
            {analysis.explanation.thresholdExceededByTie
              ? ` ${analysis.explanation.tradersSharingThresholdTime} qualifying traders share that publication time, so the count at the corrected cutoff can exceed the requested threshold. The claim remains “at least ${analysis.requestedCount},” not exactly ${analysis.requestedCount}.`
              : " That is the earliest publication in this review at which the requested distinct-trader count is met."}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function RecordFooter() {
  const model = useResultModel();
  const snapshot = useWorkspace((state) => state.snapshot);
  const draft = useWorkspace((state) => state.draft);
  const excludedIds = useWorkspace((state) => state.excludedIds);
  const prepareNarrower = useWorkspace((state) => state.prepareNarrower);
  const [lastCopied, setLastCopied] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  if (!model || snapshot.state !== "ready") return null;
  const { analysis, shareText } = model;
  const acknowledgement = copyAcknowledgement(shareText, lastCopied);

  async function copyResult() {
    const text = shareText;
    try {
      await navigator.clipboard.writeText(text);
      setLastCopied(text);
      setCopyFailed(false);
    } catch {
      setLastCopied(null);
      setCopyFailed(true);
    }
  }

  return (
    <section className="border-t border-line pt-5">
      <h2 className="font-display text-2xl leading-none tracking-tight text-ink">Coverage</h2>
      <p className="mt-4 max-w-2xl text-sm text-ink">{snapshot.provenance.statement}</p>
      <p className="mt-2 max-w-2xl text-sm text-ink">{snapshot.coverage.statement}</p>
      {snapshot.coverage.mode === "centaur" ? (
        <p className="mt-2 max-w-2xl text-sm text-ink" data-testid="resolved-asset">
          {model.resolvedLine ?? model.directoryNote}
        </p>
      ) : (
        <p className="mt-2 max-w-2xl text-sm text-ink">This engineering fixture has no Centaur directory id.</p>
      )}
      {snapshot.coverage.retrieval ? (
        <p className="mt-2 max-w-2xl text-sm text-ink" data-testid="retrieval-diagnostics">
          Retrieved {formatIsoUtc(snapshot.coverage.retrieval.retrievedAt)}. Requested{" "}
          {formatIsoUtc(snapshot.coverage.retrieval.requestedStart)} to{" "}
          {formatIsoUtc(snapshot.coverage.retrieval.requestedEnd)}.{" "}
          {snapshot.coverage.retrieval.appliedStart && snapshot.coverage.retrieval.appliedEnd
            ? `Applied ${formatIsoUtc(snapshot.coverage.retrieval.appliedStart)} to ${formatIsoUtc(snapshot.coverage.retrieval.appliedEnd)}. `
            : "Applied bounds were omitted or disagreed across the read. "}
          Feed pages {snapshot.coverage.retrieval.pagesRead}. Usable rows {snapshot.coverage.retrieval.usableRecords}.
          Unresolved rows {snapshot.coverage.retrieval.unresolvedRecords}.
          {snapshot.coverage.retrieval.note ? ` ${snapshot.coverage.retrieval.note}` : ""}
        </p>
      ) : null}
      <p className="mt-2 max-w-2xl text-sm text-muted">
        A finished Centaur feed is not the whole market. Session exclusions: {excludedIds.length}. They recompute this
        result and do not request new records. An exclusion is a sensitivity check, not a correction of the provider.
      </p>
      {analysis.countIsLowerBound && draft.startIso && draft.reviewEndIso ? (
        <button type="button" className={`${buttonQuiet} mt-4`} onClick={prepareNarrower}>
          Prepare a narrower review
        </button>
      ) : null}

      <div className="mt-8 border-t border-line pt-5">
        <h3 className="font-display text-2xl leading-none text-ink">Share the conclusion</h3>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          The text is this session’s result, with its coverage limits. Source posts are not included.
        </p>
        <textarea
          className="mt-3 min-h-36 w-full border border-line bg-paper p-3 font-mono text-xs leading-relaxed text-ink"
          readOnly
          value={shareText}
          aria-label="Qualified conclusion"
          data-testid="share-text"
        />
        <button type="button" className={`${buttonQuiet} mt-3`} onClick={() => void copyResult()}>
          {acknowledgement === "copied" ? "Copied" : "Copy conclusion"}
        </button>
        {acknowledgement === "copied" ? (
          <p className="mt-2 text-sm text-ink" role="status">
            Copied. This matches the conclusion above.
          </p>
        ) : null}
        {copyFailed && acknowledgement !== "copied" ? (
          <p className="mt-2 text-sm text-clay" role="status">
            The clipboard could not be written. The conclusion above can be selected manually.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function requestedPhrase(requested: number | null): string {
  if (requested === null) return "The requested minimum is not set.";
  return `The claim asks for at least ${requested} distinct tracked trader IDs.`;
}

function Metric({
  label,
  value,
  testId,
  emphasis = false,
}: {
  label: string;
  value: string;
  testId: string;
  emphasis?: boolean;
}) {
  return (
    <div className="border-t border-line pt-2">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={`mt-1 text-base text-ink tabular-nums ${emphasis ? "numeral-emphasis" : ""}`} data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

function tone(status: EvidenceStatus): string {
  if (status === "supported") return "border-support bg-support-bg";
  if (status === "insufficient" || status === "invalid_claim" || status === "no_qualifying_records") return "border-ochre bg-primary-bg";
  return "border-graphite bg-sunken";
}
