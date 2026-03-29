"use client";

import React from "react";
import type { CredentialEntry, ReviewAction } from "@/lib/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useVaultStore } from "@/lib/store";
import { Check, Trash2, EyeOff, Globe, User, KeyRound } from "lucide-react";

function MaskedPassword({ length }: { length: number }) {
  return <span className="font-mono text-xs tracking-wider">{"•".repeat(Math.min(length, 16))}</span>;
}

export function EntryCard({
  entry,
  showActions = true,
  compact = false,
  highlight,
}: {
  entry: CredentialEntry;
  showActions?: boolean;
  compact?: boolean;
  highlight?: "domain" | "password" | "username";
}) {
  const { decisions, setDecision, clearDecision } = useVaultStore();
  const decision = decisions[entry.id];

  const actionColors: Record<ReviewAction, string> = {
    keep: "border-emerald-500/40 bg-emerald-500/5",
    delete: "border-red-500/40 bg-red-500/5",
    ignore: "border-gray-500/40 bg-gray-500/5",
    merge: "border-blue-500/40 bg-blue-500/5",
  };

  return (
    <Card className={`transition-all ${decision ? actionColors[decision.action] : ""}`}>
      <CardContent className={compact ? "p-3" : "p-4"}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            {/* Title row */}
            <div className="flex items-center gap-2">
              <h4 className="truncate font-medium">{entry.name || "(untitled)"}</h4>
              {entry.folder && (
                <Badge variant="secondary" className="shrink-0 text-[10px]">
                  {entry.folder}
                </Badge>
              )}
              {decision && (
                <Badge
                  variant={
                    decision.action === "keep" ? "success" :
                    decision.action === "delete" ? "danger" : "secondary"
                  }
                  className="shrink-0 text-[10px] uppercase"
                >
                  {decision.action}
                </Badge>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {entry.hostname && (
                <span className={`flex items-center gap-1.5 ${highlight === "domain" ? "text-blue-400 font-medium" : "text-[hsl(var(--muted-foreground))]"}`}>
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{entry.hostname}</span>
                </span>
              )}
              {entry.username && (
                <span className={`flex items-center gap-1.5 ${highlight === "username" ? "text-purple-400 font-medium" : "text-[hsl(var(--muted-foreground))]"}`}>
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{entry.username}</span>
                </span>
              )}
              {entry.password && (
                <span className={`flex items-center gap-1.5 ${highlight === "password" ? "text-orange-400 font-medium" : "text-[hsl(var(--muted-foreground))]"}`}>
                  <KeyRound className="h-3.5 w-3.5 shrink-0" />
                  <MaskedPassword length={entry.password.length} />
                </span>
              )}
            </div>

            {/* Source & dates */}
            {!compact && (
              <div className="flex gap-3 text-xs text-[hsl(var(--muted-foreground))]/70">
                <span>Source: {entry.source}</span>
                {entry.updatedAt && (
                  <span>Updated: {new Date(entry.updatedAt).toLocaleDateString()}</span>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex shrink-0 gap-1">
              <Button
                size="icon"
                variant={decision?.action === "keep" ? "success" : "ghost"}
                className="h-8 w-8"
                onClick={() =>
                  decision?.action === "keep" ? clearDecision(entry.id) : setDecision(entry.id, "keep")
                }
                title="Keep"
              >
                <Check className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={decision?.action === "delete" ? "destructive" : "ghost"}
                className="h-8 w-8"
                onClick={() =>
                  decision?.action === "delete" ? clearDecision(entry.id) : setDecision(entry.id, "delete")
                }
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={decision?.action === "ignore" ? "secondary" : "ghost"}
                className="h-8 w-8"
                onClick={() =>
                  decision?.action === "ignore" ? clearDecision(entry.id) : setDecision(entry.id, "ignore")
                }
                title="Ignore"
              >
                <EyeOff className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function EntryComparison({ entries }: { entries: CredentialEntry[] }) {
  if (entries.length < 2) return null;

  // Find which fields differ
  const allSameDomain = entries.every((e) => e.normalizedDomain === entries[0].normalizedDomain);
  const allSameUser = entries.every((e) => e.username === entries[0].username);
  const allSamePass = entries.every((e) => e.password === entries[0].password);

  return (
    <div className="space-y-2">
      {entries.map((entry) => (
        <EntryCard
          key={entry.id}
          entry={entry}
          highlight={
            !allSameDomain ? "domain" :
            !allSameUser ? "username" :
            !allSamePass ? "password" :
            undefined
          }
        />
      ))}
    </div>
  );
}
