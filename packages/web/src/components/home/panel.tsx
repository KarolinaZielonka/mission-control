import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const LIGHT = {
  merge: { top: "border-t-merge", text: "text-merge", count: "bg-merge/15 text-merge" },
  review: { top: "border-t-review", text: "text-review", count: "bg-review/15 text-review" },
  test: { top: "border-t-test", text: "text-test", count: "bg-test/15 text-test" },
} as const;

interface Props {
  id: string;
  icon: LucideIcon;
  title: string;
  count: number;
  tone: keyof typeof LIGHT;
  className?: string;
  children: React.ReactNode;
}

export function Panel({ id, icon: Icon, title, count, tone, className, children }: Props) {
  return (
    <section
      id={id}
      className={cn(
        "rounded-lg border border-border border-t-2 bg-card overflow-hidden flex flex-col min-h-0 transition-shadow",
        LIGHT[tone].top,
        className,
      )}
    >
      <header className="flex items-center gap-2.5 px-5 h-12 border-b border-border shrink-0">
        <Icon className={cn("h-4 w-4", LIGHT[tone].text)} />
        <h3 className="font-display text-base font-semibold tracking-wide text-foreground">{title}</h3>
        <span
          className={cn(
            "ml-auto font-mono text-[12px] font-semibold tabular-nums rounded px-1.5 py-0.5",
            count > 0 ? LIGHT[tone].count : "bg-muted text-muted-foreground",
          )}
        >
          {String(count).padStart(2, "0")}
        </span>
      </header>
      {children}
    </section>
  );
}
