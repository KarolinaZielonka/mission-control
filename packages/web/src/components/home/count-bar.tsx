import { cn } from "@/lib/utils";
import { PANEL_IDS, useWorkBuckets } from "./work-buckets";
import { WORK_ICONS } from "./work-icons";

const FLASH = ["ring-2", "ring-offset-2", "ring-offset-background", "ring-primary"];

function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  el.classList.add(...FLASH);
  setTimeout(() => el.classList.remove(...FLASH), 1200);
}

const CHIPS = [
  { key: "fix", label: "fix", panel: PANEL_IDS.pullRequests, tone: "text-fix" },
  { key: "review", label: "review", panel: PANEL_IDS.reviews, tone: "text-review" },
  { key: "merge", label: "merge", panel: PANEL_IDS.pullRequests, tone: "text-merge" },
  { key: "test", label: "test", panel: PANEL_IDS.testing, tone: "text-test" },
] as const;

export function CountBar() {
  const buckets = useWorkBuckets();
  return (
    <div className="flex items-center rounded-md border border-border divide-x divide-border overflow-hidden">
      {CHIPS.map(({ key, label, panel, tone }) => {
        const count = buckets[key].length;
        const Icon = WORK_ICONS[key];
        return (
          <button
            key={key}
            type="button"
            onClick={() => jumpTo(panel)}
            disabled={count === 0}
            title={`${count} to ${label}`}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 px-2.5 text-[11px] uppercase tracking-wider text-muted-foreground transition-colors",
              count > 0 ? "hover:bg-accent/60" : "opacity-45 cursor-default",
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", count > 0 && tone)} />
            <span className={cn("font-mono text-[12px] font-semibold tabular-nums", count > 0 && tone)}>
              {String(count).padStart(2, "0")}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
