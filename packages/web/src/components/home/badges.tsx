import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { AGE_STALE_HOURS, AGE_WARM_HOURS } from "@/lib/constants";
import { issueTypeDot } from "@/lib/styles";
import { useNow } from "@/lib/use-now";
import { staleness, timeAgo } from "./formatters";

export function AgePill({ since }: { since: string }) {
  const now = useNow();
  const s = staleness(since, now);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-mono tabular-nums",
        s.pill,
      )}
      title={s.title}
    >
      <Clock className="h-2.5 w-2.5" />
      {s.label}
    </span>
  );
}

export function WaitingBadge({ since }: { since: string }) {
  const now = useNow();
  const hours = (now - new Date(since).getTime()) / 3_600_000;
  const label = timeAgo(since, now);
  const [style, title] =
    hours > AGE_STALE_HOURS
      ? ["text-fix", "Waiting over 3 days"]
      : hours > AGE_WARM_HOURS
        ? ["text-review", "Waiting over a day"]
        : ["text-muted-foreground", "Waiting less than a day"];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-mono tabular-nums",
        style,
      )}
      title={title}
    >
      <Clock className="h-2.5 w-2.5" />
      {label}
    </span>
  );
}

export function IssueTypeBadge({ type }: { type: string | null }) {
  if (!type) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
      <span
        aria-hidden
        className={cn("h-1.5 w-1.5 rounded-full", issueTypeDot[type.toLowerCase()] ?? "bg-muted-foreground/50")}
      />
      {type}
    </span>
  );
}
