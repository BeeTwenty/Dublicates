"use client";

import { AppShell } from "@/components/layout/app-shell";
import { DuplicateGroupList } from "@/components/review/duplicate-group-list";
import { useVaultStore } from "@/lib/store";
import { EmptyReviewState } from "@/components/review/empty-state";

export default function NearDuplicatesPage() {
  const analysis = useVaultStore((s) => s.analysis);

  if (!analysis) return <EmptyReviewState />;

  return (
    <AppShell>
      <DuplicateGroupList
        groups={analysis.nearDuplicates}
        title="Near Duplicates"
        description="Entries that are probably duplicates but not exact matches. Same domain with different passwords, similar titles, etc."
      />
    </AppShell>
  );
}
