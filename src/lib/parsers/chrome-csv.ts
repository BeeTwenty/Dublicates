import type { Parser, ParseResult } from "./base";
import { csvToObjects, buildEntry } from "./base";

export const chromeCsvParser: Parser = {
  format: "chrome-csv",
  name: "Chrome CSV",

  detect(content: string, fileName: string): boolean {
    const lower = fileName.toLowerCase();
    if (lower.includes("chrome") && lower.endsWith(".csv")) return true;
    const firstLine = content.split("\n")[0]?.toLowerCase() || "";
    return (
      firstLine.includes("name") &&
      firstLine.includes("url") &&
      firstLine.includes("username") &&
      firstLine.includes("password") &&
      !firstLine.includes("login_uri")
    );
  },

  parse(content: string): ParseResult {
    const errors: string[] = [];
    const rows = csvToObjects(content);

    const entries = rows
      .map((row, i) => {
        try {
          // Entries without a URL are not website logins — likely PINs, notes, credit cards, etc.
          const hasUrl = !!(row.url && row.url.trim());
          return buildEntry(
            {
              entryType: hasUrl ? "login" : "other",
              name: row.name || "",
              username: row.username || "",
              password: row.password || "",
              url: row.url || "",
              notes: row.note || row.notes || undefined,
            },
            "chrome-csv",
            row as unknown as Record<string, unknown>
          );
        } catch {
          errors.push(`Row ${i + 2}: Failed to parse`);
          return null;
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { entries, errors, format: "chrome-csv" };
  },
};
