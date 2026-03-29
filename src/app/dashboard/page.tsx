"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useVaultStore } from "@/lib/store";
import { generateDemoData } from "@/lib/demo-data";
import {
  Database,
  Globe,
  Copy,
  GitCompareArrows,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Loader2,
  Shield,
} from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const { entries, analysis, decisions, isAnalyzing, loadDemoData } = useVaultStore();

  const hasData = entries.length > 0;

  useEffect(() => {
    // Auto-load demo data if no entries
    if (!hasData) {
      loadDemoData(generateDemoData());
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const totalDecisions = Object.keys(decisions).length;
  const reviewProgress = hasData ? Math.round((totalDecisions / entries.length) * 100) : 0;

  const keepCount = Object.values(decisions).filter((d) => d.action === "keep").length;
  const deleteCount = Object.values(decisions).filter((d) => d.action === "delete").length;
  const ignoreCount = Object.values(decisions).filter((d) => d.action === "ignore").length;

  if (isAnalyzing) {
    return (
      <AppShell>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[hsl(var(--primary))]" />
            <p className="mt-4 text-[hsl(var(--muted-foreground))]">Analyzing vault entries...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  const stats = [
    {
      label: "Total Entries",
      value: analysis?.totalEntries || 0,
      icon: Database,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Unique Domains",
      value: analysis?.uniqueDomains || 0,
      icon: Globe,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      label: "Exact Duplicates",
      value: analysis?.exactDuplicates.length || 0,
      icon: Copy,
      color: "text-red-400",
      bg: "bg-red-500/10",
      href: "/review/exact-duplicates",
    },
    {
      label: "Near Duplicates",
      value: analysis?.nearDuplicates.length || 0,
      icon: GitCompareArrows,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      href: "/review/near-duplicates",
    },
    {
      label: "Reused Passwords",
      value: analysis?.reusedPasswords.length || 0,
      icon: KeyRound,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
      href: "/review/reused-passwords",
    },
    {
      label: "Incomplete Entries",
      value: analysis?.incompleteEntries.length || 0,
      icon: AlertTriangle,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      href: "/review/incomplete",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
              {hasData
                ? `Analyzing ${entries.length} entries from your vault`
                : "Import a vault export to get started"}
            </p>
          </div>
          <Button variant="outline" className="gap-2" onClick={() => router.push("/import")}>
            <Upload className="h-4 w-4" />
            Import
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card
                key={stat.label}
                className={stat.href ? "cursor-pointer transition-shadow hover:shadow-md" : ""}
                onClick={() => stat.href && router.push(stat.href)}
              >
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`rounded-xl p-3 ${stat.bg}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Review Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[hsl(var(--primary))]" />
              Review Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[hsl(var(--muted-foreground))]">
                {totalDecisions} of {entries.length} entries reviewed
              </span>
              <span className="font-medium">{reviewProgress}%</span>
            </div>
            <Progress value={reviewProgress} />
            <div className="flex flex-wrap gap-3 pt-2">
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" /> Keep: {keepCount}
              </Badge>
              <Badge variant="danger" className="gap-1">
                <Copy className="h-3 w-3" /> Delete: {deleteCount}
              </Badge>
              <Badge variant="secondary" className="gap-1">
                Ignore: {ignoreCount}
              </Badge>
              <Badge variant="outline" className="gap-1">
                Undecided: {entries.length - totalDecisions}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        {analysis && (
          <div className="grid gap-4 md:grid-cols-2">
            {analysis.exactDuplicates.length > 0 && (
              <Card className="border-red-500/20 bg-red-500/5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-red-400">
                        {analysis.exactDuplicates.length} Exact Duplicate Groups
                      </h3>
                      <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                        These are very likely the same entry saved multiple times.
                      </p>
                    </div>
                    <Button size="sm" variant="destructive" onClick={() => router.push("/review/exact-duplicates")}>
                      Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            {analysis.reusedPasswords.length > 0 && (
              <Card className="border-orange-500/20 bg-orange-500/5">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-orange-400">
                        {analysis.reusedPasswords.length} Reused Password Groups
                      </h3>
                      <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                        Same password used across different websites.
                      </p>
                    </div>
                    <Button size="sm" variant="warning" onClick={() => router.push("/review/reused-passwords")}>
                      Review
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Security Notice */}
        <Card className="border-[hsl(var(--primary))]/20 bg-[hsl(var(--primary))]/5">
          <CardContent className="flex items-start gap-4 p-5">
            <div className="rounded-lg bg-[hsl(var(--primary))]/10 p-2">
              <Shield className="h-5 w-5 text-[hsl(var(--primary))]" />
            </div>
            <div className="text-sm">
              <p className="font-medium">Security Notice</p>
              <p className="mt-1 text-[hsl(var(--muted-foreground))]">
                All vault processing happens entirely in your browser. No data is transmitted to any server.
                Password comparisons use SHA-256 hashing internally. Remember to securely delete your vault
                export files after use.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
