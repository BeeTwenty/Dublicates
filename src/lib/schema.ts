import { z } from "zod";

export const EntryTypeEnum = z.enum(["login", "card", "note", "identity", "other"]);
export type EntryType = z.infer<typeof EntryTypeEnum>;

export const CredentialEntrySchema = z.object({
  id: z.string(),
  source: z.string(),
  entryType: EntryTypeEnum,
  folder: z.string().optional(),
  name: z.string(),
  username: z.string(),
  password: z.string(),
  url: z.string(),
  domain: z.string(),
  normalizedDomain: z.string(),
  hostname: z.string(),
  notes: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  tags: z.array(z.string()).optional(),
  rawRecord: z.record(z.string(), z.unknown()).optional(),
});

export type CredentialEntry = z.infer<typeof CredentialEntrySchema>;

export type ImportFormat =
  | "bitwarden-csv"
  | "bitwarden-json"
  | "chrome-csv"
  | "1password-csv"
  | "generic-csv";

export type ReviewAction = "keep" | "delete" | "ignore" | "merge";

export type DuplicateConfidence = "very-high" | "high" | "medium" | "low";

export interface DuplicateGroup {
  id: string;
  type: "exact" | "near";
  confidence: DuplicateConfidence;
  reason: string;
  entries: CredentialEntry[];
}

export interface ReusedPasswordGroup {
  id: string;
  passwordHash: string;
  domains: string[];
  entries: CredentialEntry[];
  count: number;
}

export interface WebsiteGroup {
  domain: string;
  normalizedDomain: string;
  entries: CredentialEntry[];
  hasDuplicates: boolean;
}

export interface IncompleteEntry {
  entry: CredentialEntry;
  missingFields: string[];
  possiblyStale: boolean;
  staleReason?: string;
}

export interface ReviewDecision {
  entryId: string;
  action: ReviewAction;
  mergeTargetId?: string;
}

export interface AnalysisResult {
  totalEntries: number;
  uniqueDomains: number;
  exactDuplicates: DuplicateGroup[];
  nearDuplicates: DuplicateGroup[];
  reusedPasswords: ReusedPasswordGroup[];
  websiteGroups: WebsiteGroup[];
  incompleteEntries: IncompleteEntry[];
}

export interface ImportSession {
  id: string;
  importedAt: string;
  format: ImportFormat;
  fileName: string;
  entries: CredentialEntry[];
  analysis: AnalysisResult | null;
  decisions: Map<string, ReviewDecision>;
}
