"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EntryCard } from "@/components/review/entry-card";
import { useVaultStore } from "@/lib/store";
import { EmptyReviewState } from "@/components/review/empty-state";
import { Search, AlertTriangle, Clock } from "lucide-react";

export default function IncompletePage() {
  const analysis = useVaultStore((s) => s.analysis);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "missing" | "stale">("all");

  if (!analysis) return <EmptyReviewState />;

  const items = analysis.incompleteEntries.filter((item) => {
    if (filter === "missing" && item.missingFields.length === 0) return false;
    if (filter === "stale" && !item.possiblyStale) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.entry.name.toLowerCase().includes(q) ||
      item.entry.username.toLowerCase().includes(q) ||
      item.entry.hostname.toLowerCase().includes(q)
    );
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Incomplete & Stale</h1>
            <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
              Entries missing key fields or potentially outdated records.
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 text-base">
            {analysis.incompleteEntries.length} entries
          </Badge>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-1">
            {(["all", "missing", "stale"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg border px-3 py-2 text-sm capitalize transition-colors cursor-pointer ${
                  filter === f
                    ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                    : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Items */}
        {items.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12 text-[hsl(var(--muted-foreground))]">
              {analysis.incompleteEntries.length === 0 ? "All entries look complete!" : "No matching entries."}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <Card key={item.entry.id}>
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.missingFields.length > 0 && (
                      <div className="flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                        <span className="text-xs text-amber-400">
                          Missing: {item.missingFields.join(", ")}
                        </span>
                      </div>
                    )}
                    {item.possiblyStale && (
                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-yellow-500" />
                        <span className="text-xs text-yellow-500">{item.staleReason}</span>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <EntryCard entry={item.entry} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
