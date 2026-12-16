import { DeploymentFacts } from "@/components/by-then/deployment-facts";

export function MethodologyPanel() {
  return (
    <section id="methodology" className="border-t border-ink pt-5">
      <h2 className="font-display text-2xl leading-none tracking-tight text-ink">Methodology</h2>
      <div className="mt-5 grid max-w-3xl gap-6 text-sm text-ink">
        <p>
          Examine reported market activity, reconstruct its publication timeline, and challenge the evidence behind a
          claim. A supported result means the reviewed records contain enough distinct qualifying reports by the
          cutoff. It is not a price prediction, a trading signal, or financial advice.
        </p>
        <div>
          <h3 className="font-medium">Distinct tracked trader IDs</h3>
          <p className="mt-1 text-muted">
            The count is distinct trader identifiers in the reviewed records, not posts and not verified people.
            A second qualifying report can keep that id in the count if an earlier one is excluded. It never adds
            a second id. Cross-platform identity resolution is not established.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Publication time</h3>
          <p className="mt-1 text-muted">
            Eligibility uses the publication timestamp (Centaur <span className="font-mono">writtenAt</span> on a live
            read). That is not a claim that the record was visible, unedited, or unbackfilled at the historical
            moment. A reported event time, including Centaur’s price-request time, does not move a trader earlier.
          </p>
        </div>
        <div>
          <h3 className="font-medium">What cannot count</h3>
          <p className="mt-1 text-muted">
            Directional opinions, inferred openings, position increases, reductions, and closures do not count.
            Conflicting identities are unresolved.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Accumulation</h3>
          <p className="mt-1 text-muted">
            The chart steps once for each trader’s first qualifying publication. It reads the same list the scorer
            already produced. Repeated reports do not add a step. Traders who share a publication instant move the
            count together. If coverage is incomplete, the drawing is the evidence in hand and does not claim the
            moment the threshold was first reached.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Earliest support</h3>
          <p className="mt-1 text-muted">
            Keep the count only when coverage is complete. The cutoff moves to the earliest publication at which
            the requested number of distinct traders is reached. Traders who share that instant stay on it, and the
            claim remains “at least” the requested count.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Exclusions</h3>
          <p className="mt-1 text-muted">
            Excluding a source group is a session-local sensitivity check. It does not change the provider and it
            does not request more records. Another group can still carry the same trader. Hiding a row with the
            display filter does not change the count.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Partial retrieval</h3>
          <p className="mt-1 text-muted">
            If the page budget is exhausted or a page fails, the in-hand count is a lower bound. The earliest time
            is withheld. That is not proof the threshold was missed, and a finished feed is still not the whole market.
          </p>
        </div>
        <div>
          <h3 className="font-medium">Centaur</h3>
          <p className="mt-1 text-muted">
            Centaur is the data provider for a live review. By Then is not a Centaur product. Source text and source
            URLs stay off until a written redistribution permission is recorded.
          </p>
        </div>
        <details className="border-t border-line pt-3">
          <summary className="cursor-pointer font-medium">Technical notes</summary>
          <p className="mt-2 text-muted">
            The only scorer is analyzeDraft. A live read and the engineering fixture both use it. A live read is at most 48 hours and
            two feed pages of 100 groups per asset. A hosted process refuses the read unless the shared quota
            database is connected and public live is explicitly allowed. The preview process also keeps a local
            cap. The fault query is ignored outside development.
          </p>
          <DeploymentFacts />
        </details>
      </div>
    </section>
  );
}
