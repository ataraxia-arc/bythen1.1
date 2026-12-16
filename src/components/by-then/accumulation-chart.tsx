import { accumulationSeries } from "@/domain/accumulation";
import { formatIsoUtc } from "@/domain/time";
import { useAnalysis, useWorkspace } from "@/state/workspace-store";

const WIDTH = 640;
const HEIGHT = 280;
const PAD_L = 36;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 28;

export function AccumulationChart() {
  const analysis = useAnalysis();
  const lockMode = useWorkspace((state) => state.lockMode);
  const select = useWorkspace((state) => state.select);
  const selectedId = useWorkspace((state) => state.selectedId);
  const moveCutoff = useWorkspace((state) => state.moveCutoff);
  if (!analysis?.claim) return null;

  const series = accumulationSeries(analysis);
  const claim = analysis.claim;
  const start = Date.parse(claim.startTime);
  const end = Date.parse(claim.reviewEndTime);
  const span = end - start;
  const requested = analysis.requestedCount ?? 0;
  const last = series.points[series.points.length - 1]?.count ?? 0;
  const yMax = Math.max(requested, last, 1);
  const plotW = WIDTH - PAD_L - PAD_R;
  const plotH = HEIGHT - PAD_T - PAD_B;
  const xOf = (iso: string) => {
    const t = Date.parse(iso);
    if (!Number.isFinite(t) || span <= 0) return PAD_L;
    return PAD_L + Math.min(1, Math.max(0, (t - start) / span)) * plotW;
  };
  const yOf = (count: number) => PAD_T + (1 - count / yMax) * plotH;
  const cutoffX = xOf(claim.cutoffTime);
  const locked = lockMode === "count";
  const canMove = !locked && !series.partial && Number.isFinite(span) && span > 0;

  let path = `M ${PAD_L} ${yOf(0)}`;
  for (const point of series.points) {
    path += ` H ${xOf(point.publicationTime)} V ${yOf(point.count)}`;
  }
  if (series.points.length > 0) path += ` H ${PAD_L + plotW}`;

  function scrub(clientX: number, bounds: DOMRect) {
    if (!canMove) return;
    const ratio = (clientX - bounds.left) / bounds.width;
    const ms = start + Math.min(1, Math.max(0, ratio)) * span;
    moveCutoff(new Date(ms).toISOString());
  }

  const caption = series.partial
    ? "This drawing uses only the evidence already reviewed. It is not a complete history, and it does not mark a first supporting time."
    : series.points.length === 0
      ? "No distinct qualifying trader was published in this review."
      : "Each step is a new distinct trader. A repeated report does not add a step. The ochre line is the cutoff.";

  return (
    <section className="border-t border-ink pt-5" aria-labelledby="accumulation-heading">
      <h2 id="accumulation-heading" className="font-display text-3xl leading-none tracking-tight text-ink">
        Distinct traders over time
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted" id="accumulation-caption">
        {caption}
      </p>
      {series.points.length > 0 && Number.isFinite(span) && span > 0 ? (
        <div className="mt-5" data-testid="accumulation-chart">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-56 w-full sm:h-72"
            role="img"
            aria-labelledby="accumulation-heading accumulation-caption"
          >
            {Array.from({ length: yMax + 1 }, (_, count) => (
              <g key={count}>
                <line
                  x1={PAD_L}
                  x2={PAD_L + plotW}
                  y1={yOf(count)}
                  y2={yOf(count)}
                  className="stroke-line"
                  strokeWidth="1"
                />
                <text x={PAD_L - 8} y={yOf(count) + 4} textAnchor="end" className="fill-graphite text-[11px] tabular-nums">
                  {count}
                </text>
              </g>
            ))}
            {requested > 0 ? (
              <line
                x1={PAD_L}
                x2={PAD_L + plotW}
                y1={yOf(requested)}
                y2={yOf(requested)}
                className="stroke-graphite"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            ) : null}
            <path d={path} fill="none" className="stroke-ink" strokeWidth="1.5" />
            <line x1={cutoffX} x2={cutoffX} y1={PAD_T} y2={PAD_T + plotH} className="stroke-ochre" strokeWidth="1.5" />
            <text x={Math.min(cutoffX + 6, PAD_L + plotW - 48)} y={PAD_T + 12} className="fill-ink text-[11px]">
              Cutoff
            </text>
            {series.points.map((point) => {
              const marked =
                series.thresholdMarked &&
                analysis.earliestSupportedTime !== null &&
                Date.parse(point.publicationTime) === Date.parse(analysis.earliestSupportedTime);
              const active = point.records.some((record) => record.recordId === selectedId);
              return (
                <g key={point.publicationTime}>
                  {point.records.map((record, index) => (
                    <rect
                      key={record.recordId}
                      x={xOf(point.publicationTime) - 5}
                      y={yOf(point.count) - 5 - index * 3}
                      width="10"
                      height="10"
                      className={marked ? "fill-ochre" : active ? "fill-ink" : "fill-ivory stroke-ink"}
                      strokeWidth="1.5"
                    />
                  ))}
                </g>
              );
            })}
            {canMove ? (
              <rect
                x={PAD_L}
                y={PAD_T}
                width={plotW}
                height={plotH}
                fill="transparent"
                className="cursor-col-resize"
                role="slider"
                tabIndex={0}
                aria-label="Claim cutoff"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(((Date.parse(claim.cutoffTime) - start) / span) * 100)}
                aria-valuetext={formatIsoUtc(claim.cutoffTime)}
                onPointerDown={(event) => {
                  const bounds = event.currentTarget.getBoundingClientRect();
                  scrub(event.clientX, bounds);
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                  scrub(event.clientX, event.currentTarget.getBoundingClientRect());
                }}
                onKeyDown={(event) => {
                  const step = span / 40;
                  const current = Date.parse(claim.cutoffTime);
                  if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                    event.preventDefault();
                    moveCutoff(new Date(Math.min(end, current + step)).toISOString());
                  }
                  if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                    event.preventDefault();
                    moveCutoff(new Date(Math.max(start, current - step)).toISOString());
                  }
                }}
              />
            ) : null}
          </svg>
          <div className="mt-2 flex justify-between text-xs text-muted tabular-nums">
            <span>{formatIsoUtc(claim.startTime)}</span>
            <span>{formatIsoUtc(claim.reviewEndTime)}</span>
          </div>
          {locked ? (
            <p className="mt-2 text-sm text-muted">The cutoff is locked to the requested count. Unlock it before moving the line.</p>
          ) : canMove ? (
            <p className="mt-2 text-sm text-muted">Drag across the chart to move the cutoff inside this review. That does not call Centaur.</p>
          ) : null}
        </div>
      ) : null}
      <table className="mt-5 w-full text-left text-sm" data-testid="accumulation-table">
        <caption className="sr-only">Cumulative distinct traders by publication time</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="py-2 pr-3 font-medium">Publication</th>
            <th className="py-2 pr-3 font-medium">Traders</th>
            <th className="py-2 pr-3 font-medium">Cumulative</th>
            <th className="py-2 font-medium">
              <span className="sr-only">Inspect</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {series.points.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-3 text-muted">
                No qualifying step in this review.
              </td>
            </tr>
          ) : (
            series.points.map((point) => (
              <tr key={point.publicationTime} className="border-b border-line">
                <td className="py-2 pr-3 tabular-nums">{formatIsoUtc(point.publicationTime)}</td>
                <td className="py-2 pr-3">{point.records.map((record) => record.traderId).join(", ")}</td>
                <td className="py-2 pr-3 tabular-nums">{point.count}</td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    className="min-h-11 px-2 text-sm underline-offset-4 hover:underline"
                    onClick={() => {
                      const first = point.records[0];
                      if (first) select(first.recordId);
                    }}
                  >
                    Inspect
                  </button>
                  {canMove ? (
                    <button
                      type="button"
                      className="min-h-11 px-2 text-sm underline-offset-4 hover:underline"
                      onClick={() => moveCutoff(point.publicationTime)}
                    >
                      Use as cutoff
                    </button>
                  ) : null}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </section>
  );
}
