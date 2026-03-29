"use client";

import React, { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useVaultStore } from "@/lib/store";
import { getSupportedFormats, detectFormat } from "@/lib/parsers";
import type { ImportFormat } from "@/lib/schema";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  X,
} from "lucide-react";

export default function ImportPage() {
  const router = useRouter();
  const { importFile, isImporting, entries, importErrors, importFileName, reset } = useVaultStore();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ImportFormat | "auto">("auto");
  const [fileContent, setFileContent] = useState<{ content: string; name: string } | null>(null);
  const [detectedFormat, setDetectedFormat] = useState<ImportFormat | null>(null);

  const formats = getSupportedFormats();

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFileContent({ content, name: file.name });

      const detected = detectFormat(content, file.name);
      setDetectedFormat(detected);
      if (detected) setSelectedFormat(detected);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleImport = async () => {
    if (!fileContent) return;
    const format = selectedFormat === "auto" ? undefined : selectedFormat;
    await importFile(fileContent.content, fileContent.name, format);
    if (useVaultStore.getState().entries.length > 0) {
      router.push("/dashboard");
    }
  };

  const hasImportedData = entries.length > 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Import Vault</h1>
          <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
            Upload your password manager export file to begin analysis.
          </p>
        </div>

        {/* Security Warning */}
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="flex items-start gap-3 p-4">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="text-sm">
              <p className="font-medium text-amber-400">Handling Sensitive Data</p>
              <p className="mt-1 text-[hsl(var(--muted-foreground))]">
                Your vault export contains sensitive credentials. This tool processes everything locally
                in your browser. No data is sent to any server. Delete your export file from disk after you&apos;re done.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Currently loaded */}
        {hasImportedData && (
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <div>
                  <p className="text-sm font-medium">Currently loaded: {importFileName}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">{entries.length} entries</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={reset}>
                <X className="mr-1 h-3 w-3" /> Clear
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Upload Dropzone */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Export File</CardTitle>
            <CardDescription>
              Drag and drop a CSV or JSON vault export, or click to browse.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors ${
                isDragging
                  ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5"
                  : fileContent
                  ? "border-emerald-500/50 bg-emerald-500/5"
                  : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50 hover:bg-[hsl(var(--accent))]/50"
              }`}
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <input
                id="file-input"
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={handleFileInput}
              />
              {fileContent ? (
                <div className="text-center">
                  <FileText className="mx-auto h-10 w-10 text-emerald-400" />
                  <p className="mt-3 font-medium">{fileContent.name}</p>
                  {detectedFormat && (
                    <Badge variant="info" className="mt-2">
                      Detected: {formats.find((f) => f.value === detectedFormat)?.label || detectedFormat}
                    </Badge>
                  )}
                  <p className="mt-2 text-xs text-[hsl(var(--muted-foreground))]">
                    Click or drag to replace
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="mx-auto h-10 w-10 text-[hsl(var(--muted-foreground))]" />
                  <p className="mt-3 font-medium">Drop your vault export here</p>
                  <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                    Supports CSV and JSON files
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Format Selection */}
        {fileContent && (
          <Card>
            <CardHeader>
              <CardTitle>Import Format</CardTitle>
              <CardDescription>
                Auto-detected format shown. Override if needed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  onClick={() => setSelectedFormat("auto")}
                  className={`rounded-lg border p-3 text-left text-sm transition-colors cursor-pointer ${
                    selectedFormat === "auto"
                      ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10"
                      : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50"
                  }`}
                >
                  <p className="font-medium">Auto Detect</p>
                  <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">Best guess</p>
                </button>
                {formats.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setSelectedFormat(f.value)}
                    className={`rounded-lg border p-3 text-left text-sm transition-colors cursor-pointer ${
                      selectedFormat === f.value
                        ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10"
                        : "border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]/50"
                    }`}
                  >
                    <p className="font-medium">{f.label}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Errors */}
        {importErrors.length > 0 && (
          <Card className="border-red-500/30">
            <CardContent className="p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 text-red-400" />
                <div className="text-sm">
                  <p className="font-medium text-red-400">Import Warnings</p>
                  {importErrors.map((err, i) => (
                    <p key={i} className="mt-1 text-[hsl(var(--muted-foreground))]">{err}</p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Import Button */}
        {fileContent && (
          <Button
            className="w-full gap-2"
            size="lg"
            onClick={handleImport}
            disabled={isImporting}
          >
            {isImporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Importing...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Import & Analyze
              </>
            )}
          </Button>
        )}
      </div>
    </AppShell>
  );
}
