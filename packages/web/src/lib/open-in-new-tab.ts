import type { MouseEvent } from "react";

// Navigating a blank tab dodges installed-app link capturing that reuses an open Linear tab.
export function openInNewTab(url: string) {
  const tab = window.open("about:blank", "_blank");
  if (!tab) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  tab.opener = null;
  tab.location.replace(url);
}

export function onNewTabClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openInNewTab(e.currentTarget.href);
}
