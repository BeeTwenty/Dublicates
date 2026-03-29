"use client";

import React, { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EntryCard } from "@/components/review/entry-card";
import { useVaultStore } from "@/lib/store";
import { EmptyReviewState } from "@/components/review/empty-state";
import { groupByWebsite } from "@/lib/detection";
import { Search, Globe, Network } from "lucide-react";

export default function ByWebsitePage() {
  const analysis = useVaultStore((s) => s.analysis);
  const entries = useVaultStore((s) => s.entries);
  const [search, setSearch] = useState("");
  const [showSingle, setShowSingle] = useState(false);
  const [groupMode, setGroupMode] = useState<"domain" | "hostname">("domain");

  // Recompute groups when grouping mode changes — only include login entries
  const websiteGroups = useMemo(() => {
    if (!entries.length) return [];
    const loginEntries = entries.filter((e) => e.entryType === "login");
    return groupByWebsite(loginEntries, groupMode === "hostname");
  }, [entries, groupMode]);

  if (!analysis) return <EmptyReviewState />;

  const groups = websiteGroups.filter((group) => {
    if (!showSingle && group.entries.length < 2) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      group.domain.includes(q) ||
      group.entries.some((e) => e.username.toLowerCase().includes(q) || e.name.toLowerCase().includes(q))
    );
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">By Website</h1>
            <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
              {groupMode === "domain"
                ? "Entries grouped by base domain. Subdomains are merged together."
                : "Entries grouped by full hostname. Each subdomain is its own group."}
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 text-base">
            {websiteGroups.length} {groupMode === "hostname" ? "hosts" : "sites"}
          </Badge>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
            <Input
              placeholder="Search by domain, username, name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-1 rounded-lg border border-[hsl(var(--border))] p-1">
            <button
              onClick={() => setGroupMode("domain")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                groupMode === "domain"
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] font-medium"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              Domain
            </button>
            <button
              onClick={() => setGroupMode("hostname")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                groupMode === "hostname"
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] font-medium"
                  : "text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              Subdomain
            </button>
          </div>
          <button
            onClick={() => setShowSingle(!showSingle)}
            className={`rounded-lg border px-3 py-2 text-sm transition-colors cursor-pointer ${
              showSingle
                ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                : "border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))]"
            }`}
          >
            {showSingle ? "Showing all" : "Multi-account only"}
          </button>
        </div>

        {/* Groups */}
        {groups.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12 text-[hsl(var(--muted-foreground))]">
              No matching websites found.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <Card key={group.domain}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    {groupMode === "hostname" ? (
                      <Network className="h-4 w-4 text-[hsl(var(--primary))]" />
                    ) : (
                      <Globe className="h-4 w-4 text-[hsl(var(--primary))]" />
                    )}
                    <CardTitle className="text-base">{group.domain || "(no domain)"}</CardTitle>
                    {groupMode === "hostname" && group.normalizedDomain !== group.domain && (
                      <Badge variant="outline" className="text-[10px]">
                        {group.normalizedDomain}
                      </Badge>
                    )}
                    <Badge variant={group.entries.length > 1 ? "warning" : "secondary"}>
                      {group.entries.length} {group.entries.length === 1 ? "entry" : "entries"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {group.entries.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} highlight="domain" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
