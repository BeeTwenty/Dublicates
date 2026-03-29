import type { CredentialEntry, EntryType, ImportFormat } from "../schema";
import { extractDomainInfo } from "../domain";

export interface ParseResult {
  entries: CredentialEntry[];
  errors: string[];
  format: ImportFormat;
}

export interface Parser {
  format: ImportFormat;
  name: string;
  detect: (content: string, fileName: string) => boolean;
  parse: (content: string) => ParseResult;
}

let idCounter = 0;

export function generateId(): string {
  return `entry_${Date.now()}_${++idCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

export function buildEntry(
  fields: Partial<CredentialEntry> & { url?: string; entryType?: EntryType },
  source: string,
  raw?: Record<string, unknown>
): CredentialEntry {
  const url = fields.url || "";
  const domainInfo = extractDomainInfo(url);

  return {
    id: generateId(),
    source,
    entryType: fields.entryType || "login",
    folder: fields.folder || undefined,
    name: fields.name || "",
    username: fields.username || "",
    password: fields.password || "",
    url,
    domain: domainInfo.domain,
    normalizedDomain: domainInfo.normalizedDomain,
    hostname: domainInfo.hostname,
    notes: fields.notes || undefined,
    createdAt: fields.createdAt || undefined,
    updatedAt: fields.updatedAt || undefined,
    tags: fields.tags || undefined,
    rawRecord: raw,
  };
}

export function parseCSVRows(content: string): string[][] {
  const rows: string[][] = [];
  let current = "";
  let inQuotes = false;
  let row: string[] = [];

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const next = content[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(current.trim());
        current = "";
      } else if (char === "\n" || (char === "\r" && next === "\n")) {
        row.push(current.trim());
        current = "";
        if (row.some((cell) => cell !== "")) rows.push(row);
        row = [];
        if (char === "\r") i++;
      } else {
        current += char;
      }
    }
  }

  row.push(current.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);

  return rows;
}

export function csvToObjects(content: string): Record<string, string>[] {
  const rows = parseCSVRows(content);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, i) => {
      obj[header] = row[i] || "";
    });
    return obj;
  });
}
