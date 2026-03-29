"use client";

import { AppShell } from "@/components/layout/app-shell";
import { DuplicateGroupList } from "@/components/review/duplicate-group-list";
import { useVaultStore } from "@/lib/store";
import { EmptyReviewState } from "@/components/review/empty-state";

export default function ExactDuplicatesPage() {
  const analysis = useVaultStore((s) => s.analysis);

  if (!analysis) return <EmptyReviewState />;

  return (
    <AppShell>
      <DuplicateGroupList
        groups={analysis.exactDuplicates}
        title="Exact Duplicates"
        description="Entries that are very likely the same record saved multiple times. Same domain, username, and password."
      />
    </AppShell>
  );
}
