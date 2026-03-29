import type { ImportFormat } from "../schema";
import type { Parser, ParseResult } from "./base";
import { bitwardenCsvParser } from "./bitwarden-csv";
import { bitwardenJsonParser } from "./bitwarden-json";
import { chromeCsvParser } from "./chrome-csv";
import { onePasswordCsvParser } from "./onepassword-csv";
import { genericCsvParser } from "./generic-csv";

export type { ParseResult, Parser };

const parsers: Parser[] = [
  bitwardenJsonParser,
  bitwardenCsvParser,
  chromeCsvParser,
  onePasswordCsvParser,
  genericCsvParser, // fallback — always last
];

export function detectFormat(content: string, fileName: string): ImportFormat | null {
  for (const parser of parsers) {
    if (parser.format === "generic-csv") continue;
    if (parser.detect(content, fileName)) return parser.format;
  }
  if (fileName.toLowerCase().endsWith(".csv")) return "generic-csv";
  if (fileName.toLowerCase().endsWith(".json")) return "bitwarden-json";
  return null;
}

export function parseVaultExport(content: string, fileName: string, format?: ImportFormat): ParseResult {
  const selectedFormat = format || detectFormat(content, fileName);
  if (!selectedFormat) {
    return {
      entries: [],
      errors: ["Could not detect file format. Please select a format manually."],
      format: "generic-csv",
    };
  }

  const parser = parsers.find((p) => p.format === selectedFormat);
  if (!parser) {
    return {
      entries: [],
      errors: [`No parser found for format: ${selectedFormat}`],
      format: selectedFormat,
    };
  }

  return parser.parse(content);
}

export function getSupportedFormats(): Array<{ value: ImportFormat; label: string }> {
  return parsers.map((p) => ({ value: p.format, label: p.name }));
}
