import {
  credentialSentence,
  databaseSentence,
  enablementSentence,
  enforcementSentence,
  publicLiveSentence,
} from "@/domain/deployment-report";
import { RELEASE_ID } from "@/lib/release";
import { useWorkspace } from "@/state/workspace-store";

/** Server-reported release and database state. It does not score a claim. */
export function DeploymentFacts() {
  const report = useWorkspace((state) => state.deploymentReport);
  if (!report) {
    return (
      <p className="mt-2 text-muted" data-testid="deployment-report">
        The server has not reported a release yet.
      </p>
    );
  }
  const same = report.releaseId === RELEASE_ID;
  return (
    <div className="mt-2 grid gap-2 text-muted" data-testid="deployment-report">
      <p>
        {same
          ? `Release ${report.releaseId}. This page and the server are the same build.`
          : `Server release ${report.releaseId}. This page was built as ${RELEASE_ID}.`}
      </p>
      <p>{databaseSentence(report.database)}</p>
      <p>{credentialSentence(report.credential)}</p>
      <p>{publicLiveSentence(report.publicLive)}</p>
      <p>{enforcementSentence(report.enforcement)}</p>
      <p>{enablementSentence(report)}</p>
    </div>
  );
}
