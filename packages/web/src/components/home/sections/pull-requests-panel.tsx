import { useMemo } from "react";
import { CheckCircle2, Clock, GitPullRequest, PencilLine } from "lucide-react";
import { useContextStore } from "@/stores/context-store";
import { PRGroup } from "../pr-row";
import { PRRowSkeleton } from "../skeletons";
import { ErrorNote } from "../error-note";
import { PANEL_IDS } from "../work-buckets";
import { Panel } from "../panel";

export function PullRequestsPanel() {
  const pullRequests = useContextStore(({pullRequests}) => pullRequests);
  const loading = useContextStore(({loading}) => loading);
  const error = useContextStore(({errors}) => errors.pullRequests);

  const groups = useMemo(() => {
    const sorted = [...pullRequests].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const needsChanges: typeof sorted = [];
    const readyToMerge: typeof sorted = [];
    const awaitingReview: typeof sorted = [];
    const drafts: typeof sorted = [];
    for (const pr of sorted) {
      if (pr.state === "draft") drafts.push(pr);
      else if (pr.review_state === "changes_requested") needsChanges.push(pr);
      else if (pr.review_state === "approved" && pr.state !== "closed" && pr.state !== "merged")
        readyToMerge.push(pr);
      else awaitingReview.push(pr);
    }
    return { needsChanges, readyToMerge, awaitingReview, drafts };
  }, [pullRequests]);

  return (
    <Panel id={PANEL_IDS.pullRequests} icon={GitPullRequest} title="Pull requests" count={pullRequests.length} tone="merge">
      <div className="overflow-y-auto flex-1">
        {loading.pullRequests && pullRequests.length === 0 ? (
          <div className="divide-y divide-border">
            {[0, 1, 2, 3].map((i) => (
              <PRRowSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorNote message={error} />
        ) : pullRequests.length === 0 ? (
          <p className="text-sm text-muted-foreground p-5">No open pull requests</p>
        ) : (
          <>
            {groups.needsChanges.length > 0 && (
              <PRGroup
                icon={<PencilLine className="h-3 w-3 text-fix" />}
                label="Needs changes"
                count={groups.needsChanges.length}
                prs={groups.needsChanges}
              />
            )}
            {groups.readyToMerge.length > 0 && (
              <PRGroup
                icon={<CheckCircle2 className="h-3 w-3 text-merge" />}
                label="Ready to merge"
                count={groups.readyToMerge.length}
                prs={groups.readyToMerge}
              />
            )}
            {groups.awaitingReview.length > 0 && (
              <PRGroup
                icon={<Clock className="h-3 w-3 text-review" />}
                label="Awaiting review"
                count={groups.awaitingReview.length}
                prs={groups.awaitingReview}
              />
            )}
            {groups.drafts.length > 0 && (
              <PRGroup
                icon={<GitPullRequest className="h-3 w-3 text-muted-foreground" />}
                label="Drafts"
                count={groups.drafts.length}
                prs={groups.drafts}
              />
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
