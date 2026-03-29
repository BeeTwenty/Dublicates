import type { Parser, ParseResult } from "./base";
import { csvToObjects, buildEntry } from "./base";

export const bitwardenCsvParser: Parser = {
  format: "bitwarden-csv",
  name: "Bitwarden CSV",

  detect(content: string, fileName: string): boolean {
    const lower = fileName.toLowerCase();
    if (lower.includes("bitwarden") && lower.endsWith(".csv")) return true;
    const firstLine = content.split("\n")[0]?.toLowerCase() || "";
    return (
      firstLine.includes("folder") &&
      firstLine.includes("login_uri") &&
      firstLine.includes("login_username") &&
      firstLine.includes("login_password")
    );
  },

  parse(content: string): ParseResult {
    const errors: string[] = [];
    const rows = csvToObjects(content);

    const entries = rows
      .map((row, i) => {
        try {
          // Bitwarden CSV may have type field - we only want logins
          if (row.type && row.type !== "login") return null;

          return buildEntry(
            {
              folder: row.folder || undefined,
              name: row.name || "",
              username: row.login_username || "",
              password: row.login_password || "",
              url: row.login_uri || "",
              notes: row.notes || undefined,
            },
            "bitwarden-csv",
            row as unknown as Record<string, unknown>
          );
        } catch {
          errors.push(`Row ${i + 2}: Failed to parse`);
          return null;
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { entries, errors, format: "bitwarden-csv" };
  },
};
