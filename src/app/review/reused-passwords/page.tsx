"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EntryCard } from "@/components/review/entry-card";
import { useVaultStore } from "@/lib/store";
import { EmptyReviewState } from "@/components/review/empty-state";
import { Search, AlertTriangle, KeyRound } from "lucide-react";

export default function ReusedPasswordsPage() {
  const analysis = useVaultStore((s) => s.analysis);
  const [search, setSearch] = useState("");

  if (!analysis) return <EmptyReviewState />;

  const groups = analysis.reusedPasswords.filter((group) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      group.domains.some((d) => d.includes(q)) ||
      group.entries.some((e) => e.username.toLowerCase().includes(q))
    );
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Reused Passwords</h1>
            <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
              The same password used across different websites. This is a security risk.
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 text-base">
            {analysis.reusedPasswords.length} groups
          </Badge>
        </div>

        {/* Warning */}
        <Card className="border-orange-500/20 bg-orange-500/5">
          <CardContent className="flex items-start gap-3 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-400" />
            <div className="text-sm">
              <p className="font-medium text-orange-400">Security Risk</p>
              <p className="mt-1 text-[hsl(var(--muted-foreground))]">
                Reusing passwords means a breach on one site exposes all others.
                Consider changing these to unique passwords.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
          <Input
            placeholder="Search by domain or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Groups */}
        {groups.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12 text-[hsl(var(--muted-foreground))]">
              {analysis.reusedPasswords.length === 0 ? "No reused passwords found!" : "No matching groups."}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {groups.map((group) => (
              <Card key={group.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-orange-400" />
                      <CardTitle className="text-base">
                        Password reused across {group.count} sites
                      </CardTitle>
                      <Badge variant="danger">{group.count} sites</Badge>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.domains.map((domain) => (
                      <Badge key={domain} variant="outline" className="text-xs">
                        {domain}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {group.entries.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} highlight="password" />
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
