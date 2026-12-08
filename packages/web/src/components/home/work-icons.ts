import { Eye, FlaskConical, GitMerge, Wrench } from "lucide-react";

export const WORK_ICONS = {
  fix: Wrench,
  review: Eye,
  merge: GitMerge,
  test: FlaskConical,
} as const;
