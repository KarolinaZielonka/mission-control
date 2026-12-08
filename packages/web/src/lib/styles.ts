export const prBadge: Record<string, string> = {
  open: "bg-transparent text-muted-foreground border-border",
  draft: "bg-transparent text-muted-foreground border-border",
  merged: "bg-transparent text-muted-foreground border-border",
  closed: "bg-transparent text-fix border-fix/30",
};

export const priorityRank: Record<string, number> = {
  highest: 0,
  high: 1,
  medium: 2,
  low: 3,
  lowest: 4,
};

export const issueTypeDot: Record<string, string> = {
  bug: "bg-fix",
  "prod-issue": "bg-fix",
};

export type ActionTone = "fix" | "review" | "merge" | "test";

export const ACTION_TONES: Record<
  ActionTone,
  { bar: string; iconWrap: string; iconText: string; btn: string; card: string; rowHover: string }
> = {
  fix: {
    bar: "bg-fix",
    iconWrap: "bg-fix/10",
    iconText: "text-fix",
    btn: "bg-fix/15 border-fix/35 text-fix hover:bg-fix/25",
    card: "bg-fix/[0.07] border-fix/30",
    rowHover: "hover:bg-fix/[0.04]",
  },
  review: {
    bar: "bg-review",
    iconWrap: "bg-review/10",
    iconText: "text-review",
    btn: "bg-review/15 border-review/35 text-review hover:bg-review/25",
    card: "bg-review/[0.07] border-review/30",
    rowHover: "hover:bg-review/[0.04]",
  },
  merge: {
    bar: "bg-merge",
    iconWrap: "bg-merge/10",
    iconText: "text-merge",
    btn: "bg-merge/15 border-merge/35 text-merge hover:bg-merge/25",
    card: "bg-merge/[0.07] border-merge/30",
    rowHover: "hover:bg-merge/[0.04]",
  },
  test: {
    bar: "bg-test",
    iconWrap: "bg-test/10",
    iconText: "text-test",
    btn: "bg-test/15 border-test/35 text-test hover:bg-test/25",
    card: "bg-test/[0.07] border-test/30",
    rowHover: "hover:bg-test/[0.04]",
  },
};
