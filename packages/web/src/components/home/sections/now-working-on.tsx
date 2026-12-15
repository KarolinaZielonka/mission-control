import { TrendingUp } from "lucide-react";
import { useContextStore } from "@/stores/context-store";
import { Bone } from "../skeletons";
import { onNewTabClick } from "@/lib/open-in-new-tab";

const isReviewStatus = (s: string) => /review/i.test(s);

export function NowWorkingOn() {
  const myLinearIssues = useContextStore(({myLinearIssues}) => myLinearIssues);
  const loading = useContextStore(({loading}) => loading);
  const error = useContextStore(({errors}) => errors.myLinearIssues);

  const inProgressTickets = myLinearIssues.filter(
    ({status, status_type}) => status_type === "started" && !isReviewStatus(status),
  );

  return (
    <div className="rounded-lg border border-border bg-card flex items-center gap-3 px-3 py-1.5 shrink-0 min-h-[40px]">
      <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-border/60">
        <TrendingUp className="h-3.5 w-3.5 text-brand" />
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-medium whitespace-nowrap">
          Now working on
        </span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto flex-1 scrollbar-thin">
        {loading.myLinearIssues && myLinearIssues.length === 0 ? (
          <Bone className="h-5 w-48" />
        ) : error ? (
          <span className="text-[11px] text-fix italic">Couldn't load Linear issues</span>
        ) : inProgressTickets.length === 0 ? (
          <span className="text-[11px] text-muted-foreground italic">Nothing in progress</span>
        ) : (
          inProgressTickets.map((issue) => (
            <a
              key={issue.key}
              href={issue.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onNewTabClick}
              className="group inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-brand/30 bg-brand/5 hover:bg-brand/10 hover:border-brand/50 transition-colors shrink-0 max-w-[360px]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0 animate-pulse" />
              <span className="text-[11px] font-mono leading-none text-brand shrink-0">
                {issue.key}
              </span>
              <span className="text-[12px] leading-none text-foreground/90 truncate">
                {issue.summary}
              </span>
              {issue.story_points != null && (
                <span className="text-[10px] leading-none text-muted-foreground shrink-0">
                  SP:{issue.story_points}
                </span>
              )}
            </a>
          ))
        )}
      </div>
      {inProgressTickets.length > 0 && (
        <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground/70 pl-2 border-l border-border/60">
          {inProgressTickets.length}
        </span>
      )}
    </div>
  );
}
