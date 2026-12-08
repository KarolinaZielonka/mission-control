import { GitMerge, GitPullRequest, XCircle } from "lucide-react";

export function getPRIcon(state: string) {
  switch (state.toLowerCase()) {
    case "merged":
      return <GitMerge className="h-4 w-4 text-brand" />;
    case "closed":
      return <XCircle className="h-4 w-4 text-fix" />;
    case "draft":
      return <GitPullRequest className="h-4 w-4 text-muted-foreground" />;
    default:
      return <GitPullRequest className="h-4 w-4 text-muted-foreground" />;
  }
}
