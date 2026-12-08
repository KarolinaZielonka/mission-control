import { useMemo } from "react";
import type { ActionTone } from "@/lib/styles";
import { useNow } from "@/lib/use-now";
import { useDoneToday } from "@/stores/done-store";
import { timeAgo } from "./formatters";
import { fixReason, useWorkBuckets } from "./work-buckets";
import { WORK_ICONS } from "./work-icons";

export interface QueueItem {
  id: string;
  tone: ActionTone;
  icon: React.ReactNode;
  primary: string;
  secondary: string;
  actionLabel: string;
  url: string;
}

const FIX_LABEL = {
  ci: "CI failing on",
  conflict: "Merge conflict on",
  changes: "Changes requested on",
};

export function useDoNowItems(): { items: QueueItem[]; doneCount: number } {
  const buckets = useWorkBuckets();
  const now = useNow();
  const done = useDoneToday(now);

  const items = useMemo<QueueItem[]>(() => {
    const fix = buckets.fix.map((pr) => {
      return {
        id: `fix-${pr.url}`,
        tone: "fix" as const,
        icon: <WORK_ICONS.fix className="h-4 w-4" />,
        primary: `${FIX_LABEL[fixReason(pr) ?? "changes"]} #${pr.number}`,
        secondary: `${pr.repo} · ${pr.title}`,
        actionLabel: "Fix",
        url: pr.url,
      };
    });
    const review = buckets.review.map((pr) => ({
      id: `review-${pr.url}`,
      tone: "review" as const,
      icon: <WORK_ICONS.review className="h-4 w-4" />,
      primary: `Review ${pr.author}'s PR`,
      secondary: `${pr.repo}#${pr.number} · ${pr.title} · waiting ${timeAgo(pr.created_at, now)}`,
      actionLabel: "Review",
      url: pr.url,
    }));
    const merge = buckets.merge.map((pr) => ({
      id: `merge-${pr.url}`,
      tone: "merge" as const,
      icon: <WORK_ICONS.merge className="h-4 w-4" />,
      primary: `#${pr.number} approved, ready to merge`,
      secondary: `${pr.repo} · ${pr.title}`,
      actionLabel: "Merge",
      url: pr.url,
    }));
    const test = buckets.test.map((issue) => ({
      id: `test-${issue.key}`,
      tone: "test" as const,
      icon: <WORK_ICONS.test className="h-4 w-4" />,
      primary: `Pick up ${issue.key} for testing`,
      secondary: [issue.issue_type, issue.summary].filter(Boolean).join(" · "),
      actionLabel: "Open",
      url: issue.url,
    }));
    const notDone = (item: QueueItem) => !done.includes(item.id);
    return [
      ...[...fix, ...review, ...merge].filter(notDone),
      ...test.filter(notDone).slice(0, 1),
    ];
  }, [buckets, now, done]);

  return { items, doneCount: done.length };
}
