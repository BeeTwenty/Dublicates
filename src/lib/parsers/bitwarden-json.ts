import type { ParseResult } from "./base";
import { buildEntry, generateId } from "./base";
import type { Parser } from "./base";

interface BitwardenJsonLogin {
  uris?: Array<{ uri: string }>;
  username?: string;
  password?: string;
}

interface BitwardenJsonItem {
  id?: string;
  folderId?: string;
  type?: number;
  name?: string;
  notes?: string;
  login?: BitwardenJsonLogin;
  creationDate?: string;
  revisionDate?: string;
}

interface BitwardenJsonExport {
  items?: BitwardenJsonItem[];
  folders?: Array<{ id: string; name: string }>;
}

export const bitwardenJsonParser: Parser = {
  format: "bitwarden-json",
  name: "Bitwarden JSON",

  detect(content: string, fileName: string): boolean {
    const lower = fileName.toLowerCase();
    if (lower.includes("bitwarden") && lower.endsWith(".json")) return true;
    try {
      const data = JSON.parse(content);
      return Array.isArray(data.items) && data.items.some((item: BitwardenJsonItem) => item.login);
    } catch {
      return false;
    }
  },

  parse(content: string): ParseResult {
    const errors: string[] = [];
    let data: BitwardenJsonExport;

    try {
      data = JSON.parse(content);
    } catch {
      return { entries: [], errors: ["Invalid JSON file"], format: "bitwarden-json" };
    }

    const folderMap = new Map<string, string>();
    if (data.folders) {
      data.folders.forEach((f) => folderMap.set(f.id, f.name));
    }

    const entries = (data.items || [])
      .filter((item) => item.type === 1 || item.login) // type 1 = login
      .map((item, i) => {
        try {
          const uri = item.login?.uris?.[0]?.uri || "";
          return buildEntry(
            {
              id: generateId(),
              folder: item.folderId ? folderMap.get(item.folderId) : undefined,
              name: item.name || "",
              username: item.login?.username || "",
              password: item.login?.password || "",
              url: uri,
              notes: item.notes || undefined,
              createdAt: item.creationDate || undefined,
              updatedAt: item.revisionDate || undefined,
            },
            "bitwarden-json",
            item as unknown as Record<string, unknown>
          );
        } catch {
          errors.push(`Item ${i}: Failed to parse`);
          return null;
        }
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);

    return { entries, errors, format: "bitwarden-json" };
  },
};
