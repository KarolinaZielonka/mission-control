import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, X } from "lucide-react";
import { WATCHED_REPOS } from "@dashboard/shared";
import { cn } from "@/lib/utils";
import { ACTION_TONES, type ActionTone } from "@/lib/styles";
import { subscribeToAlerts, type PrAlert, type PrAlertKind } from "@/lib/api";
import { useContextStore } from "@/stores/context-store";
import { useNow } from "@/lib/use-now";
import { timeAgo } from "../formatters";
import { useDoNowItems, type QueueItem } from "../do-now-items";
import { WORK_ICONS } from "../work-icons";
import { onNewTabClick } from "@/lib/open-in-new-tab";

const MAX_ALERTS = 5;
const STRIP_SIZE = 4;


const ALERT_STYLE: Record<PrAlertKind, { tone: ActionTone; icon: React.ReactNode }> = {
  ci_passed: { tone: "merge", icon: <Check className="h-4 w-4" /> },
  approved: { tone: "merge", icon: <WORK_ICONS.merge className="h-4 w-4" /> },
  ci_failed: { tone: "fix", icon: <WORK_ICONS.fix className="h-4 w-4" /> },
  changes_requested: { tone: "fix", icon: <WORK_ICONS.fix className="h-4 w-4" /> },
  conflict: { tone: "fix", icon: <WORK_ICONS.fix className="h-4 w-4" /> },
  review_requested: { tone: "review", icon: <WORK_ICONS.review className="h-4 w-4" /> },
};

function useAlertStream() {
  const setAlerts = useContextStore(({ setAlerts }) => setAlerts);
  const fetchPullRequests = useContextStore(({ fetchPullRequests }) => fetchPullRequests);
  const fetchReviewRequestedPRs = useContextStore(
    ({ fetchReviewRequestedPRs }) => fetchReviewRequestedPRs,
  );
  useEffect(
    () =>
      subscribeToAlerts({
        onRecent: setAlerts,
        onAlerts: (fresh) => {
          setAlerts([...fresh, ...useContextStore.getState().alerts].slice(0, MAX_ALERTS));
          void fetchPullRequests([...WATCHED_REPOS]);
          void fetchReviewRequestedPRs();
        },
      }),
    [setAlerts, fetchPullRequests, fetchReviewRequestedPRs],
  );
}

export function DoNowQueue() {
  useAlertStream();
  const alerts = useContextStore(({ alerts }) => alerts);
  const dismissAlert = useContextStore(({ dismissAlert }) => dismissAlert);
  const now = useNow();
  const { items } = useDoNowItems();

  const alertByUrl = useMemo(() => {
    const map = new Map<string, PrAlert>();
    for (const alert of alerts) if (!map.has(alert.url)) map.set(alert.url, alert);
    return map;
  }, [alerts]);
  const queuedUrls = new Set(items.map((i) => i.url));
  const updates = alerts.filter((a) => !queuedUrls.has(a.url));

  const markSeen = (url: string) => {
    for (const alert of alerts) if (alert.url === url) dismissAlert(alert.id);
  };

  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, STRIP_SIZE);
  const hidden = items.length - STRIP_SIZE;

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden shrink-0 shadow-lg shadow-black/20">
      <div className="flex flex-wrap items-center gap-2.5 px-5 min-h-11 py-2 border-b border-border">
        <span
          aria-hidden
          className={cn("h-1.5 w-1.5 rounded-full", items.length === 0 ? "bg-merge" : "bg-review animate-pulse")}
        />
        <p className="font-display text-base font-semibold tracking-wide text-foreground">Do now</p>
        <span className="font-mono text-[12px] text-muted-foreground tabular-nums">
          {String(items.length).padStart(2, "0")}
        </span>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
          {updates.map((alert) => (
            <UpdateChip
              key={alert.id}
              alert={alert}
              ago={timeAgo(alert.at, now)}
              onDismiss={() => dismissAlert(alert.id)}
            />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 h-6 px-2 rounded-md text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
            >
              {expanded ? "Show less" : `+${hidden} more`}
              <ChevronDown className={cn("h-3 w-3 transition-transform", expanded && "rotate-180")} />
            </button>
          )}
        </div>
      </div>
      {items.length === 0 ? (
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="p-1.5 rounded-md bg-merge/10 text-merge shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="text-sm text-foreground">
            <span className="font-medium">You're clear.</span>{" "}
            <span className="text-muted-foreground">Nothing urgent right now — good time to pick up something new.</span>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2 p-2">
          {visible.map((item, i) => (
            <QueueCard
              key={item.id}
              item={item}
              rank={i + 1}
              alert={alertByUrl.get(item.url)}
              onOpen={() => markSeen(item.url)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function QueueCard({
  item,
  rank,
  alert,
  onOpen,
}: {
  item: QueueItem;
  rank: number;
  alert: PrAlert | undefined;
  onOpen: () => void;
}) {
  const t = ACTION_TONES[item.tone];
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        onOpen();
        onNewTabClick(e);
      }}
      className={cn(
        "group relative flex items-center gap-3 pl-4 pr-3 py-2.5 rounded-md border transition-colors",
        t.card,
        t.rowHover,
      )}
    >
      <span aria-hidden className={cn("absolute inset-y-2 left-0 w-[3px] rounded-full", t.bar)} />
      <span className="w-4 text-[11px] font-mono text-muted-foreground tabular-nums shrink-0">
        {String(rank).padStart(2, "0")}
      </span>
      <div className={cn("p-1.5 rounded-md shrink-0", t.iconWrap, t.iconText)}>{item.icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1.5">
          <p className="text-sm text-foreground font-medium line-clamp-2">{item.primary}</p>
          {alert && (
            <span
              title={alert.text}
              className="shrink-0 mt-1 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-brand"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse" />
              New
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{item.secondary}</p>
      </div>
      <span
        className={cn(
          "shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors",
          t.btn,
        )}
      >
        {item.actionLabel}
        <ArrowRight className="h-3 w-3" />
      </span>
    </a>
  );
}

function UpdateChip({ alert, ago, onDismiss }: { alert: PrAlert; ago: string; onDismiss: () => void }) {
  const { tone, icon } = ALERT_STYLE[alert.kind];
  const t = ACTION_TONES[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 h-6 pl-1.5 pr-0.5 rounded-full border text-[11px]", t.btn)}>
      <a
        href={alert.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          onDismiss();
          onNewTabClick(e);
        }}
        title={`${alert.repo} · ${alert.title} · ${ago}`}
        className="inline-flex items-center gap-1 min-w-0 max-w-[280px]"
      >
        <span className="shrink-0 [&_svg]:h-3 [&_svg]:w-3">{icon}</span>
        <span className="truncate">{alert.text}</span>
      </a>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="p-0.5 rounded-full hover:bg-background/40 transition-colors shrink-0"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
