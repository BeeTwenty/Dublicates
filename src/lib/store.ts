import { create } from "zustand";
import type {
  CredentialEntry,
  AnalysisResult,
  ReviewDecision,
  ReviewAction,
  ImportFormat,
} from "./schema";
import { parseVaultExport } from "./parsers";
import { analyzeEntries } from "./detection";

interface VaultState {
  // Data
  entries: CredentialEntry[];
  analysis: AnalysisResult | null;
  decisions: Record<string, ReviewDecision>;
  importFormat: ImportFormat | null;
  importFileName: string | null;
  importErrors: string[];

  // UI state
  isImporting: boolean;
  isAnalyzing: boolean;

  // Actions
  importFile: (content: string, fileName: string, format?: ImportFormat) => Promise<void>;
  runAnalysis: () => Promise<void>;
  setDecision: (entryId: string, action: ReviewAction, mergeTargetId?: string) => void;
  bulkSetDecision: (entryIds: string[], action: ReviewAction) => void;
  clearDecision: (entryId: string) => void;
  getKeptEntries: () => CredentialEntry[];
  getDeletedEntries: () => CredentialEntry[];
  getUndecidedEntries: () => CredentialEntry[];
  reset: () => void;
  loadDemoData: (entries: CredentialEntry[]) => Promise<void>;
}

export const useVaultStore = create<VaultState>((set, get) => ({
  entries: [],
  analysis: null,
  decisions: {},
  importFormat: null,
  importFileName: null,
  importErrors: [],
  isImporting: false,
  isAnalyzing: false,

  importFile: async (content: string, fileName: string, format?: ImportFormat) => {
    set({ isImporting: true, importErrors: [] });
    try {
      const result = parseVaultExport(content, fileName, format);
      set({
        entries: result.entries,
        importFormat: result.format,
        importFileName: fileName,
        importErrors: result.errors,
        isImporting: false,
        analysis: null,
        decisions: {},
      });
      // Auto-analyze after import
      await get().runAnalysis();
    } catch (err) {
      set({
        isImporting: false,
        importErrors: [err instanceof Error ? err.message : "Import failed"],
      });
    }
  },

  runAnalysis: async () => {
    const { entries } = get();
    if (entries.length === 0) return;
    set({ isAnalyzing: true });
    try {
      const analysis = await analyzeEntries(entries);
      set({ analysis, isAnalyzing: false });
    } catch {
      set({ isAnalyzing: false });
    }
  },

  setDecision: (entryId: string, action: ReviewAction, mergeTargetId?: string) => {
    set((state) => ({
      decisions: {
        ...state.decisions,
        [entryId]: { entryId, action, mergeTargetId },
      },
    }));
  },

  bulkSetDecision: (entryIds: string[], action: ReviewAction) => {
    set((state) => {
      const newDecisions = { ...state.decisions };
      for (const id of entryIds) {
        newDecisions[id] = { entryId: id, action };
      }
      return { decisions: newDecisions };
    });
  },

  clearDecision: (entryId: string) => {
    set((state) => {
      const newDecisions = { ...state.decisions };
      delete newDecisions[entryId];
      return { decisions: newDecisions };
    });
  },

  getKeptEntries: () => {
    const { entries, decisions } = get();
    return entries.filter((e) => {
      const decision = decisions[e.id];
      return !decision || decision.action === "keep";
    });
  },

  getDeletedEntries: () => {
    const { entries, decisions } = get();
    return entries.filter((e) => decisions[e.id]?.action === "delete");
  },

  getUndecidedEntries: () => {
    const { entries, decisions } = get();
    return entries.filter((e) => !decisions[e.id]);
  },

  reset: () => {
    set({
      entries: [],
      analysis: null,
      decisions: {},
      importFormat: null,
      importFileName: null,
      importErrors: [],
      isImporting: false,
      isAnalyzing: false,
    });
  },

  loadDemoData: async (entries: CredentialEntry[]) => {
    set({
      entries,
      importFormat: "bitwarden-csv",
      importFileName: "demo-vault.csv",
      importErrors: [],
      decisions: {},
    });
    await get().runAnalysis();
  },
}));
