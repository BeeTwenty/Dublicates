"use client";

import React, { useState } from "react";
import type { DuplicateGroup } from "@/lib/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EntryComparison } from "./entry-card";
import { useVaultStore } from "@/lib/store";
import { Search, CheckCheck, Trash2 } from "lucide-react";

const confidenceColors = {
  "very-high": "danger",
  high: "warning",
  medium: "info",
  low: "secondary",
} as const;

export function DuplicateGroupList({
  groups,
  title,
  description,
}: {
  groups: DuplicateGroup[];
  title: string;
  description: string;
}) {
  const [search, setSearch] = useState("");
  const { bulkSetDecision } = useVaultStore();

  const filtered = groups.filter((group) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return group.entries.some(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q) ||
        e.hostname.toLowerCase().includes(q) ||
        e.normalizedDomain.toLowerCase().includes(q)
    );
  });

  const handleKeepFirstDeleteRest = (group: DuplicateGroup) => {
    if (group.entries.length < 2) return;
    const [first, ...rest] = group.entries;
    useVaultStore.getState().setDecision(first.id, "keep");
    bulkSetDecision(rest.map((e) => e.id), "delete");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
        </div>
        <Badge variant="outline" className="shrink-0 text-base">
          {groups.length} groups
        </Badge>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
        <Input
          placeholder="Search by name, username, domain..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Groups */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12 text-[hsl(var(--muted-foreground))]">
            {groups.length === 0 ? "No groups found." : "No matching groups."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((group) => (
            <Card key={group.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base">{group.entries[0]?.normalizedDomain || group.entries[0]?.name || "Unknown"}</CardTitle>
                    <Badge variant={confidenceColors[group.confidence]}>
                      {group.confidence.replace("-", " ")}
                    </Badge>
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">{group.entries.length} entries</span>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 text-xs"
                      onClick={() => handleKeepFirstDeleteRest(group)}
                    >
                      <CheckCheck className="h-3 w-3" />
                      Keep first
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1 text-xs text-red-400"
                      onClick={() => bulkSetDecision(group.entries.map((e) => e.id), "delete")}
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete all
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{group.reason}</p>
              </CardHeader>
              <CardContent>
                <EntryComparison entries={group.entries} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
