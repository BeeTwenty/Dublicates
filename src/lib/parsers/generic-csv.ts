import type { Parser, ParseResult } from "./base";
import { csvToObjects, buildEntry } from "./base";

// Mapping config for column names to our schema fields
interface ColumnMapping {
  name?: string;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  folder?: string;
}

function guessMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  const lower = headers.map((h) => h.toLowerCase());

  // Name/Title
  const nameIdx = lower.findIndex((h) =>
    ["name", "title", "entry", "label", "site"].includes(h)
  );
  if (nameIdx >= 0) mapping.name = headers[nameIdx];

  // Username
  const userIdx = lower.findIndex((h) =>
    ["username", "user", "login", "email", "login_username", "user name"].includes(h)
  );
  if (userIdx >= 0) mapping.username = headers[userIdx];

  // Password
  const passIdx = lower.findIndex((h) =>
    ["password", "pass", "login_password", "secret"].includes(h)
  );
  if (passIdx >= 0) mapping.password = headers[passIdx];

  // URL
  const urlIdx = lower.findIndex((h) =>
    ["url", "uri", "website", "login_uri", "web site", "site"].includes(h)
  );
  if (urlIdx >= 0) mapping.url = headers[urlIdx];

  // Notes
  const notesIdx = lower.findIndex((h) =>
    ["notes", "note", "comments", "extra", "notesplain"].includes(h)
  );
  if (notesIdx >= 0) mapping.notes = headers[notesIdx];

  // Folder
  const folderIdx = lower.findIndex((h) =>
    ["folder", "group", "category", "vault"].includes(h)
  );
  if (folderIdx >= 0) mapping.folder = headers[folderIdx];

  return mapping;
}

export const genericCsvParser: Parser = {
  format: "generic-csv",
  name: "Generic CSV",

  detect(_content: string, fileName: string): boolean {
    return fileName.toLowerCase().endsWith(".csv");
  },

  parse(content: string): ParseResult {
    const errors: string[] = [];
    const rows = csvToObjects(content);
    if (rows.length === 0) {
      return { entries: [], errors: ["No data found in CSV"], format: "generic-csv" };
    }

    const headers = Object.keys(rows[0]);
    const mapping = guessMapping(headers);

    if (!mapping.username && !mapping.password && !mapping.url) {
      errors.push("Could not auto-detect column mapping. Using best guess.");
    }

    const entries = rows
      .map((row, i) => {
        try {
          const url = (mapping.url ? row[mapping.url] : "") || "";
          return buildEntry(
            {
              entryType: url.trim() ? "login" : "other",
              name: (mapping.name ? row[mapping.name] : "") || "",
              username: (mapping.username ? row[mapping.username] : "") || "",
              password: (mapping.password ? row[mapping.password] : "") || "",
              url,
              notes: mapping.notes ? row[mapping.notes] : undefined,
              folder: mapping.folder ? row[mapping.folder] : undefined,
            },
            "generic-csv",
            row as unknown as Record<string, unknown>
          );
        } catch {
          errors.push(`Row ${i + 2}: Failed to parse`);
          return null;
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { entries, errors, format: "generic-csv" };
  },
};
