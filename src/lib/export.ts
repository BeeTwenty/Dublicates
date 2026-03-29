import type { CredentialEntry, ReviewAction, ReviewDecision } from "./schema";

export function exportToCSV(entries: CredentialEntry[]): string {
  const headers = ["name", "url", "username", "password", "folder", "notes"];
  const rows = entries.map((e) =>
    headers.map((h) => {
      const val = e[h as keyof CredentialEntry];
      const str = typeof val === "string" ? val : "";
      // Escape quotes and wrap in quotes if contains comma/quote/newline
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export function exportToJSON(entries: CredentialEntry[]): string {
  const safe = entries.map(({ rawRecord, ...rest }) => rest);
  return JSON.stringify(safe, null, 2);
}

export interface ReviewReport {
  generatedAt: string;
  totalEntries: number;
  keptEntries: number;
  deletedEntries: number;
  ignoredEntries: number;
  undecidedEntries: number;
  exactDuplicateGroups: number;
  nearDuplicateGroups: number;
  reusedPasswordGroups: number;
  incompleteEntries: number;
}

export function generateReport(
  entries: CredentialEntry[],
  decisions: Record<string, ReviewDecision>,
  stats: {
    exactDuplicateGroups: number;
    nearDuplicateGroups: number;
    reusedPasswordGroups: number;
    incompleteEntries: number;
  }
): ReviewReport {
  const counts = { keep: 0, delete: 0, ignore: 0 };
  let undecided = 0;

  for (const entry of entries) {
    const d = decisions[entry.id];
    if (!d) {
      undecided++;
    } else {
      counts[d.action as keyof typeof counts] = (counts[d.action as keyof typeof counts] || 0) + 1;
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    totalEntries: entries.length,
    keptEntries: counts.keep,
    deletedEntries: counts.delete,
    ignoredEntries: counts.ignore,
    undecidedEntries: undecided,
    ...stats,
  };
}

export function downloadFile(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
