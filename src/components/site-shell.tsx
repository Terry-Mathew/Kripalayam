import type { ReactNode } from "react";

// Pass-through foundation shell. Worktree A replaces this with the shared header,
// mobile menu, language toggle, footer, and helplines dialog.
export function SiteShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
