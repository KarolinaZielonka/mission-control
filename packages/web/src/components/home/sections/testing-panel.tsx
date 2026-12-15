import { useMemo, useState } from "react";
import { ChevronRight, ExternalLink } from "lucide-react";
import type { LinearIssue } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useContextStore } from "@/stores/context-store";
import { AgePill, IssueTypeBadge } from "../badges";
import { IssueRowSkeleton } from "../skeletons";
import { ErrorNote } from "../error-note";
import { PANEL_IDS } from "../work-buckets";
import { Panel } from "../panel";
import { WORK_ICONS } from "../work-icons";
import { onNewTabClick } from "@/lib/open-in-new-tab";

const ALL = "__all__";
const OTHER = "__other__";
const NO_TEAM = "No team";
const COLLAPSED_BY_DEFAULT = new Set(["Ed"]);

export function TestingPanel() {
  const issues = useContextStore(({unassignedTestingIssues}) => unassignedTestingIssues);
  const loading = useContextStore(({loading}) => loading.unassignedTestingIssues);
  const error = useContextStore(({errors}) => errors.unassignedTestingIssues);

  const [filter, setFilter] = useState(ALL);
  const [toggled, setToggled] = useState<Set<string>>(() => new Set());

  const releases = useMemo(() => {
    const counts = new Map<string, number>();
    for (const issue of issues) {
      const key = issue.release ?? OTHER;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return [...counts.entries()].sort(([a], [b]) =>
      a === OTHER ? 1 : b === OTHER ? -1 : b.localeCompare(a, undefined, { numeric: true }),
    );
  }, [issues]);

  const activeFilter = releases.some(([r]) => r === filter) ? filter : ALL;

  const sections = useMemo(() => {
    const visible =
      activeFilter === ALL ? issues : issues.filter((i) => (i.release ?? OTHER) === activeFilter);
    const byTeam = new Map<string, LinearIssue[]>();
    for (const issue of visible) {
      const team = issue.team ?? NO_TEAM;
      byTeam.set(team, [...(byTeam.get(team) ?? []), issue]);
    }
    return [...byTeam.entries()].sort(
      ([a, aIssues], [b, bIssues]) =>
        Number(COLLAPSED_BY_DEFAULT.has(a)) - Number(COLLAPSED_BY_DEFAULT.has(b)) ||
        Number(a === NO_TEAM) - Number(b === NO_TEAM) ||
        bIssues.length - aIssues.length ||
        a.localeCompare(b),
    );
  }, [issues, activeFilter]);

  const isOpen = (team: string) => COLLAPSED_BY_DEFAULT.has(team) === toggled.has(team);
  const toggle = (team: string) =>
    setToggled((prev) => {
      const next = new Set(prev);
      if (!next.delete(team)) next.add(team);
      return next;
    });

  const total = issues.length;

  return (
    <Panel id={PANEL_IDS.testing} icon={WORK_ICONS.test} title="Ready to test" count={total} tone="test" className="lg:col-span-2 xl:col-span-1">
      {releases.length > 1 && (
        <div className="flex flex-wrap gap-1.5 px-5 py-2 border-b border-border shrink-0">
          <FilterChip label="All" count={total} active={activeFilter === ALL} onClick={() => setFilter(ALL)} />
          {releases.map(([release, count]) => (
            <FilterChip
              key={release}
              label={release === OTHER ? "no release" : release}
              count={count}
              active={activeFilter === release}
              onClick={() => setFilter(release)}
            />
          ))}
        </div>
      )}
      <div className="overflow-y-auto flex-1">
        {loading && total === 0 ? (
          <div className="divide-y divide-border">
            {[0, 1, 2].map((i) => (
              <IssueRowSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <ErrorNote message={error} />
        ) : total === 0 ? (
          <p className="text-sm text-muted-foreground p-5">No unassigned tickets in testing</p>
        ) : (
          sections.map(([team, teamIssues]) => (
            <TeamSection
              key={team}
              team={team}
              issues={teamIssues}
              open={isOpen(team)}
              onToggle={() => toggle(team)}
            />
          ))
        )}
      </div>
    </Panel>
  );
}

function TeamSection({
  team,
  issues,
  open,
  onToggle,
}: {
  team: string;
  issues: LinearIssue[];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="sticky top-0 z-10 flex w-full items-center gap-2 px-5 h-8 bg-muted/60 backdrop-blur text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronRight className={cn("h-3 w-3 transition-transform", open && "rotate-90")} />
        {team}
        <span className="ml-auto tabular-nums font-mono">{issues.length}</span>
      </button>
      {open && (
        <div className="divide-y divide-border border-t border-border">
          {issues.map((issue) => (
            <TestingRow key={issue.key} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 h-6 px-2.5 rounded-full border text-[11px] transition-colors",
        active
          ? "text-test border-test/50 bg-test/10"
          : "text-muted-foreground border-border hover:text-foreground hover:bg-accent/40",
      )}
    >
      {label}
      <span className="tabular-nums opacity-70">{count}</span>
    </button>
  );
}

function TestingRow({ issue }: { issue: LinearIssue }) {
  return (
    <a
      href={issue.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onNewTabClick}
      className="flex items-center gap-3 px-5 py-3 hover:bg-accent/20 transition-colors group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 whitespace-nowrap">
          <span className="text-[11px] font-mono text-muted-foreground">{issue.key}</span>
          <IssueTypeBadge type={issue.issue_type} />
          {issue.status_changed_at && <AgePill since={issue.status_changed_at} />}
          {issue.release && (
            <span className="text-[11px] text-test border border-test/40 rounded px-1.5">{issue.release}</span>
          )}
          {issue.story_points != null && (
            <span className="text-[11px] text-muted-foreground">SP:{issue.story_points}</span>
          )}
        </div>
        <p className="text-sm text-foreground line-clamp-2 mt-1">{issue.summary}</p>
      </div>
      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </a>
  );
}
