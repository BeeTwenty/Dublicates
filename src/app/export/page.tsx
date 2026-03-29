"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useVaultStore } from "@/lib/store";
import { exportToCSV, exportToJSON, generateReport, downloadFile } from "@/lib/export";
import {
  Download,
  FileText,
  FileJson,
  ClipboardList,
  CheckCircle2,
  Trash2,
  AlertTriangle,
} from "lucide-react";

export default function ExportPage() {
  const { entries, decisions, analysis } = useVaultStore();
  const [showConfirm, setShowConfirm] = useState(false);
  const [exportType, setExportType] = useState<"csv" | "json" | "report" | null>(null);

  const keptEntries = entries.filter((e) => {
    const d = decisions[e.id];
    return !d || d.action === "keep";
  });

  const deletedEntries = entries.filter((e) => decisions[e.id]?.action === "delete");
  const undecidedEntries = entries.filter((e) => !decisions[e.id]);

  const handleExport = (type: "csv" | "json" | "report") => {
    if (undecidedEntries.length > 0 && type !== "report") {
      setExportType(type);
      setShowConfirm(true);
      return;
    }
    performExport(type);
  };

  const performExport = (type: "csv" | "json" | "report") => {
    setShowConfirm(false);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

    if (type === "csv") {
      const csv = exportToCSV(keptEntries);
      downloadFile(csv, `vault-cleaned-${timestamp}.csv`, "text/csv");
    } else if (type === "json") {
      const json = exportToJSON(keptEntries);
      downloadFile(json, `vault-cleaned-${timestamp}.json`, "application/json");
    } else {
      const report = generateReport(entries, decisions, {
        exactDuplicateGroups: analysis?.exactDuplicates.length || 0,
        nearDuplicateGroups: analysis?.nearDuplicates.length || 0,
        reusedPasswordGroups: analysis?.reusedPasswords.length || 0,
        incompleteEntries: analysis?.incompleteEntries.length || 0,
      });
      const reportText = formatReport(report);
      downloadFile(reportText, `vault-review-report-${timestamp}.txt`, "text/plain");
    }
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Export</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Export your cleaned vault or generate a review report.
          </p>
        </div>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Review Summary</CardTitle>
            <CardDescription>Overview of your decisions before export.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-[hsl(var(--muted))]/50 p-4 text-center">
                <p className="text-2xl font-bold">{entries.length}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Total</p>
              </div>
              <div className="rounded-lg bg-emerald-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">{keptEntries.length}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Keeping</p>
              </div>
              <div className="rounded-lg bg-red-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-red-400">{deletedEntries.length}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Removing</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-amber-400">{undecidedEntries.length}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Undecided</p>
              </div>
            </div>

            {undecidedEntries.length > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-500/10 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-sm text-amber-400">
                  {undecidedEntries.length} entries have no decision yet.
                  Undecided entries will be included in the export by default.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Export Options */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => handleExport("csv")}>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="rounded-xl bg-[hsl(var(--primary))]/10 p-3">
                <FileText className="h-6 w-6 text-[hsl(var(--primary))]" />
              </div>
              <h3 className="mt-3 font-semibold">Clean CSV</h3>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                Export kept entries as a clean CSV file for re-import.
              </p>
              <Badge variant="secondary" className="mt-3">
                {keptEntries.length} entries
              </Badge>
            </CardContent>
          </Card>

          <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => handleExport("json")}>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="rounded-xl bg-cyan-500/10 p-3">
                <FileJson className="h-6 w-6 text-cyan-400" />
              </div>
              <h3 className="mt-3 font-semibold">Clean JSON</h3>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                Export kept entries as structured JSON.
              </p>
              <Badge variant="secondary" className="mt-3">
                {keptEntries.length} entries
              </Badge>
            </CardContent>
          </Card>

          <Card className="cursor-pointer transition-shadow hover:shadow-md" onClick={() => handleExport("report")}>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="rounded-xl bg-purple-500/10 p-3">
                <ClipboardList className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="mt-3 font-semibold">Review Report</h3>
              <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">
                Summary of findings and decisions. No passwords included.
              </p>
              <Badge variant="secondary" className="mt-3">Text file</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Security reminder */}
        <Card className="border-[hsl(var(--primary))]/20 bg-[hsl(var(--primary))]/5">
          <CardContent className="flex items-start gap-3 p-4">
            <Download className="mt-0.5 h-5 w-5 shrink-0 text-[hsl(var(--primary))]" />
            <div className="text-sm">
              <p className="font-medium">After Export</p>
              <p className="mt-1 text-[hsl(var(--muted-foreground))]">
                Remember to securely delete your original vault export files.
                Exported files contain sensitive credentials — store them securely
                or import them into your password manager immediately.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Confirmation Dialog */}
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Undecided Entries</DialogTitle>
              <DialogDescription>
                You have {undecidedEntries.length} entries without a review decision.
                These will be included in the export. Continue?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowConfirm(false)}>
                Go Back
              </Button>
              <Button onClick={() => exportType && performExport(exportType)}>
                Export Anyway
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}

function formatReport(report: import("@/lib/export").ReviewReport): string {
  return `
╔═══════════════════════════════════════════╗
║       VAULT DUPLICATE REVIEW REPORT       ║
╚═══════════════════════════════════════════╝

Generated: ${new Date(report.generatedAt).toLocaleString()}

── SUMMARY ──────────────────────────────────
Total entries analyzed:     ${report.totalEntries}
Entries to keep:            ${report.keptEntries}
Entries to delete:          ${report.deletedEntries}
Entries ignored:            ${report.ignoredEntries}
Entries undecided:          ${report.undecidedEntries}

── FINDINGS ─────────────────────────────────
Exact duplicate groups:     ${report.exactDuplicateGroups}
Near duplicate groups:      ${report.nearDuplicateGroups}
Reused password groups:     ${report.reusedPasswordGroups}
Incomplete entries:         ${report.incompleteEntries}

── NOTE ─────────────────────────────────────
This report does not contain any passwords
or sensitive credential data. It is safe to
share for audit purposes.

Generated by Vault Duplicate Review.
`.trim();
}
