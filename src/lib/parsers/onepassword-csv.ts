import type { Parser, ParseResult } from "./base";
import { csvToObjects, buildEntry } from "./base";

export const onePasswordCsvParser: Parser = {
  format: "1password-csv",
  name: "1Password CSV",

  detect(content: string, fileName: string): boolean {
    const lower = fileName.toLowerCase();
    if (lower.includes("1password") && lower.endsWith(".csv")) return true;
    const firstLine = content.split("\n")[0]?.toLowerCase() || "";
    return (
      firstLine.includes("title") &&
      firstLine.includes("website") &&
      (firstLine.includes("username") || firstLine.includes("login"))
    );
  },

  parse(content: string): ParseResult {
    const errors: string[] = [];
    const rows = csvToObjects(content);

    const entries = rows
      .map((row, i) => {
        try {
          const url = row.website || row.url || "";
          return buildEntry(
            {
              entryType: url.trim() ? "login" : "other",
              name: row.title || "",
              username: row.username || row.login || "",
              password: row.password || "",
              url,
              notes: row.notes || row.notesplain || undefined,
              tags: row.tags ? row.tags.split(",").map((t: string) => t.trim()) : undefined,
            },
            "1password-csv",
            row as unknown as Record<string, unknown>
          );
        } catch {
          errors.push(`Row ${i + 2}: Failed to parse`);
          return null;
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { entries, errors, format: "1password-csv" };
  },
};
