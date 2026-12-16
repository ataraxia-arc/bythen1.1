import { claimSentence, issueMessage, researchQuestion, validateDraft } from "@/domain/analyze";
import { validateAcquisition } from "@/domain/centaur-read";
import { FIXTURE_ASSET_OPTIONS } from "@/domain/fixture";
import { liveGateMessage } from "@/domain/live-gate";
import { FIXTURE_DATE, formatIsoUtc } from "@/domain/time";
import { buttonGhost, buttonPrimary, fieldClass } from "@/components/by-then/controls";
import { Panel } from "@/components/by-then/panel";
import { isDirection, useWorkspace } from "@/state/workspace-store";

export function ClaimComposer() {
  const draft = useWorkspace((state) => state.draft);
  const snapshot = useWorkspace((state) => state.snapshot);
  const dataMode = useWorkspace((state) => state.dataMode);
  const lockMode = useWorkspace((state) => state.lockMode);
  const awaitingRun = useWorkspace((state) => state.awaitingRun);
  const validationMessage = useWorkspace((state) => state.validationMessage);
  const patchDraft = useWorkspace((state) => state.patchDraft);
  const resetClaim = useWorkspace((state) => state.resetClaim);
  const runInvestigation = useWorkspace((state) => state.runInvestigation);
  const applyLivePreset = useWorkspace((state) => state.applyLivePreset);
  const applyCountPreset = useWorkspace((state) => state.applyCountPreset);
  const startAnother = useWorkspace((state) => state.startAnother);
  const liveGate = useWorkspace((state) => state.liveGate);
  const clockArmed = useWorkspace((state) => state.clockArmed);
  const live = dataMode === "live";
  const assetOptions = live
    ? ["BTC", "ETH", "SOL"].map((id) => ({
        id,
        label: id,
        covered: snapshot.state === "ready" ? snapshot.coverage.assets.includes(id) : false,
      }))
    : FIXTURE_ASSET_OPTIONS;
  const checked = validateDraft(draft);
  const localIssues = checked.issues.map(issueMessage);
  const timeIssues = checked.issues.filter((code) =>
    code === "time_invalid" || code === "start_after_cutoff" || code === "cutoff_after_review_end",
  );
  const countInvalid = checked.issues.includes("count_not_positive_integer");
  const acquisition =
    live && draft.startIso && draft.reviewEndIso
      ? validateAcquisition({ symbols: ["BTC", "ETH", "SOL"], start: draft.startIso, end: draft.reviewEndIso })
      : { ok: true as const };
  const intervalInvalid = timeIssues.length > 0 || !acquisition.ok;
  const describedBy = [
    timeIssues.length > 0 ? "time-issues" : "",
    !acquisition.ok ? "acquisition-issues" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Panel title="The claim">
      <p className="font-display text-2xl leading-snug text-ink" data-testid="research-question">
        {researchQuestion(draft)}
      </p>
      {(!live || clockArmed) ? (
        <p className="text-sm text-ink" data-testid="claim-sentence">
          {claimSentence(draft)}
        </p>
      ) : (
        <p className="text-sm text-muted" data-testid="claim-sentence">
          The review window is taken from the current UTC hour. It is not an old example date.
        </p>
      )}
      <p className="text-sm text-muted">
        {live
          ? "Nothing is retrieved until you run the investigation. A preset only sets the UTC window."
          : "Engineering fixture. These traders are not Centaur sources."}
      </p>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Investigation presets">
        <button type="button" className={buttonQuietClass} onClick={() => applyLivePreset(24)}>
          Last 24 hours
        </button>
        <button type="button" className={buttonQuietClass} onClick={() => applyLivePreset(48)}>
          Last 48 hours
        </button>
        <button type="button" className={buttonQuietClass} onClick={applyCountPreset}>
          At least 3 traders
        </button>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-ink">Asset</span>
          <select
            className={fieldClass}
            value={draft.asset}
            onChange={(event) => patchDraft({ asset: event.target.value })}
          >
            {assetOptions.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.label}
                {asset.covered ? "" : live ? "" : " — not in this fixture"}
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend className="text-sm font-medium text-ink">Position direction</legend>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(["long", "short"] as const).map((direction) => (
              <label
                key={direction}
                className="flex min-h-11 items-center gap-2 rounded-md border border-line px-3 text-sm capitalize"
              >
                <input
                  type="radio"
                  name="direction"
                  value={direction}
                  checked={draft.direction === direction}
                  onChange={(event) => {
                    if (isDirection(event.target.value)) patchDraft({ direction: event.target.value });
                  }}
                />
                {direction}
                {direction === "short" && !live ? <span className="text-muted">Outside this fixture</span> : null}
              </label>
            ))}
          </div>
        </fieldset>

        {live && !clockArmed ? (
          <p className="text-sm text-muted">Setting the review from the latest completed UTC hour. Nothing is requested.</p>
        ) : live ? (
          <>
            <UtcInstantField
              id="review-start"
              label="Review start"
              value={draft.startIso ?? ""}
              invalid={intervalInvalid}
              describedBy={describedBy}
              onChange={(startIso) => patchDraft({ startIso })}
            />
            <UtcInstantField
              id="cutoff"
              label="Claim cutoff"
              value={draft.cutoffIso ?? ""}
              locked={lockMode === "count"}
              lockLabel="Locked. This cutoff follows the requested trader count."
              invalid={intervalInvalid}
              describedBy={describedBy}
              onChange={(cutoffIso) => patchDraft({ cutoffIso })}
            />
            <UtcInstantField
              id="review-end"
              label="Review end"
              value={draft.reviewEndIso ?? ""}
              invalid={intervalInvalid}
              describedBy={describedBy}
              onChange={(reviewEndIso) => patchDraft({ reviewEndIso })}
            />
            <p className="text-sm text-muted">
              Review start is the first publication that can count. The cutoff is the claim. Review end keeps later
              publications visible so you can see when the count would have been reached. Moving the cutoff inside a
              finished review does not request new records.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">
              Fixture date {FIXTURE_DATE}. Used only by the engineering check. The public product does not load these records.
            </p>
            <TimeField id="review-start" label="Review start" value={draft.start} invalid={intervalInvalid} describedBy={describedBy} onChange={(start) => patchDraft({ start })} />
            <TimeField
              id="cutoff"
              label="Claim cutoff"
              value={draft.cutoff}
              locked={lockMode === "count"}
              lockLabel="Locked. This cutoff follows the requested trader count."
              invalid={intervalInvalid}
              describedBy={describedBy}
              onChange={(cutoff) => patchDraft({ cutoff })}
            />
            <TimeField id="review-end" label="Review end" value={draft.reviewEnd} invalid={intervalInvalid} describedBy={describedBy} onChange={(reviewEnd) => patchDraft({ reviewEnd })} />
          </>
        )}
        {(live ? clockArmed : true) && timeIssues.length > 0 ? (
          <ul id="time-issues" className="grid gap-1 text-sm text-clay">
            {timeIssues.map((code) => (
              <li key={code}>{issueMessage(code)}</li>
            ))}
          </ul>
        ) : null}

        <label className="grid gap-1 text-sm" htmlFor="trader-count">
          <span className="font-medium text-ink">Requested distinct traders</span>
          <input
            id="trader-count"
            className={fieldClass}
            inputMode="numeric"
            value={draft.countRaw}
            readOnly={lockMode === "time"}
            aria-invalid={countInvalid || undefined}
            aria-describedby={countInvalid ? "count-issues" : undefined}
            onChange={(event) => patchDraft({ countRaw: event.target.value })}
          />
          {lockMode === "time" ? (
            <span className="text-muted">Locked. This count follows the cutoff. Unlock it in the correction panel.</span>
          ) : (
            <span className="text-muted">A positive whole number. The claim says “at least” this many tracked trader IDs.</span>
          )}
          {countInvalid ? (
            <span id="count-issues" className="text-clay">
              Enter a positive whole number. The field was not rewritten.
            </span>
          ) : null}
        </label>
      </div>

      {localIssues.filter((message) => !timeIssues.map(issueMessage).includes(message) && message !== issueMessage("count_not_positive_integer")).length > 0 ? (
        <ul className="mt-4 grid gap-1 text-sm text-clay" data-testid="claim-issues">
          {localIssues
            .filter((message) => !timeIssues.map(issueMessage).includes(message) && message !== issueMessage("count_not_positive_integer"))
            .map((message) => (
              <li key={message}>{message}</li>
            ))}
        </ul>
      ) : null}
      {!acquisition.ok ? (
        <p id="acquisition-issues" className="mt-3 text-sm text-clay">
          {acquisition.message}
        </p>
      ) : null}
      {validationMessage ? <p className="mt-3 text-sm text-clay">{validationMessage}</p> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={buttonPrimary} onClick={runInvestigation} data-testid="run-investigation" disabled={live && !clockArmed}>
          Run investigation
        </button>
        <button type="button" className={`${buttonGhost} px-0`} onClick={resetClaim}>
          Reset claim and exclusions
        </button>
        <button type="button" className={`${buttonGhost} px-0`} onClick={startAnother}>
          Start another investigation
        </button>
      </div>
      {awaitingRun ? (
        <p className="mt-3 text-sm text-ink" data-testid="awaiting-run">
          {liveGateMessage(liveGate)}
        </p>
      ) : null}
      {draft.cutoffIso ? <p className="sr-only">{formatIsoUtc(draft.cutoffIso)}</p> : null}
    </Panel>
  );
}

const buttonQuietClass =
  "inline-flex min-h-11 items-center justify-center border-b border-transparent px-2 text-sm text-ink hover:border-ink";

function TimeField({
  id,
  label,
  value,
  onChange,
  locked = false,
  lockLabel,
  invalid = false,
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  locked?: boolean;
  lockLabel?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <label className="grid gap-1 text-sm" htmlFor={id}>
      <span className="font-medium text-ink">
        {label} <span className="font-normal text-muted">UTC</span>
      </span>
      <input
        id={id}
        className={fieldClass}
        type="time"
        step={60}
        value={value}
        readOnly={locked}
        aria-readonly={locked}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid && describedBy ? describedBy : undefined}
        onChange={(event) => onChange(normalizeTime(event.target.value))}
      />
      {locked && lockLabel ? <span className="text-muted">{lockLabel}</span> : null}
    </label>
  );
}

function UtcInstantField({
  id,
  label,
  value,
  onChange,
  locked = false,
  lockLabel,
  invalid = false,
  describedBy,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  locked?: boolean;
  lockLabel?: string;
  invalid?: boolean;
  describedBy?: string;
}) {
  const parsed = Date.parse(value);
  const valid = Number.isFinite(parsed);
  const date = valid ? new Date(parsed).toISOString().slice(0, 10) : "";
  const time = valid ? new Date(parsed).toISOString().slice(11, 19) : "";
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-ink">
        {label} <span className="font-normal text-muted">UTC</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm" htmlFor={`${id}-date`}>
          <span className="text-muted">Date</span>
          <input
            id={`${id}-date`}
            className={fieldClass}
            type="date"
            value={date}
            readOnly={locked}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid && describedBy ? describedBy : undefined}
            onChange={(event) => onChange(composeUtc(event.target.value, time || "00:00:00", value))}
          />
        </label>
        <label className="grid gap-1 text-sm" htmlFor={`${id}-time`}>
          <span className="text-muted">Time</span>
          <input
            id={`${id}-time`}
            className={fieldClass}
            type="time"
            step={1}
            value={time}
            readOnly={locked}
            aria-readonly={locked}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid && describedBy ? describedBy : undefined}
            onChange={(event) => onChange(composeUtc(date, event.target.value, value))}
          />
        </label>
      </div>
      {locked && lockLabel ? <span className="text-sm text-muted">{lockLabel}</span> : null}
    </fieldset>
  );
}

function composeUtc(date: string, time: string, previous = ""): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!match) return `${date}T${time}`;
  const seconds = match[3] ?? "00";
  const fraction = /\.(\d{1,3})Z$/.exec(previous)?.[1] ?? "000";
  const millis = fraction.padEnd(3, "0").slice(0, 3);
  const candidate = `${date}T${match[1]}:${match[2]}:${seconds}.${millis}Z`;
  const ms = Date.parse(candidate);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : candidate;
}

function normalizeTime(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  return match ? `${match[1]}:${match[2]}` : value;
}
