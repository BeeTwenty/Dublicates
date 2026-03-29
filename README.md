# Vault Duplicate Review

A privacy-first, local-only tool for reviewing and cleaning password vault exports. Import your vault data, detect duplicates and reused passwords, review findings, and export a cleaned version — all without sending a single byte to the cloud.

## Features

- **Multi-format import**: Bitwarden CSV/JSON, Chrome CSV, 1Password CSV, generic CSV with auto-detection
- **Smart duplicate detection**: Exact matches, near-duplicates, reused passwords, incomplete entries
- **Confidence scoring**: Each duplicate group is rated (very high → low) based on match quality
- **Grouped review**: Side-by-side comparison with keep/delete/ignore actions per entry
- **Bulk actions**: Keep first & delete rest, delete all in group, etc.
- **Export**: Clean CSV, JSON, or a text-based review report (no passwords in report)
- **Dashboard**: Overview with stats, progress tracking, and quick actions
- **Dark mode**: Default dark theme, modern dashboard-style UI
- **100% local**: All processing happens in your browser — zero external API calls

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The dashboard automatically loads demo data so you can explore the UI immediately. To use your own data, navigate to the Import page and upload a vault export file.

## Security Notes

- **No data transmission**: Your vault data never leaves your machine. There are no analytics, telemetry, or external API calls.
- **Password handling**: Passwords are never logged to the console. Internal comparisons use SHA-256 hashing. Passwords are displayed as masked dots in the UI.
- **File cleanup**: After importing and the reviewing, delete your vault export files from disk. The app reminds you of this.
- **Session-based**: Data lives in browser memory only. Refreshing the page clears everything. Nothing is persisted to disk.

## Supported Import Formats

| Format | Extension | Auto-detected by |
|---|---|---|
| Bitwarden CSV | `.csv` | Column headers (`folder`, `login_uri`, `login_username`, `login_password`) |
| Bitwarden JSON | `.json` | JSON structure with `items` array containing `login` objects |
| Chrome CSV | `.csv` | Column headers (`name`, `url`, `username`, `password`) |
| 1Password CSV | `.csv` | Column headers (`title`, `website`) |
| Generic CSV | `.csv` | Fallback — auto-maps common column names |

### Adding New Importers

Create a new parser in `src/lib/parsers/` implementing the `Parser` interface:

```typescript
interface Parser {
  format: ImportFormat;
  name: string;
  detect: (content: string, fileName: string) => boolean;
  parse: (content: string) => ParseResult;
}
```

Register it in `src/lib/parsers/index.ts` (before the generic fallback).

## Parsing Strategy

1. **File reading**: Client-side FileReader reads the uploaded file as text
2. **Format detection**: Each parser's `detect()` runs against content and filename
3. **CSV parsing**: Custom parser handles quoted fields, escaped quotes, and multi-line values
4. **Normalization**: Every entry is normalized into a `CredentialEntry` with domain extraction
5. **Domain normalization**: URLs are parsed to extract hostname, strip `www.`, and resolve registrable domain (handles multi-part TLDs like `.co.uk`)

Example: `https://accounts.google.com/signin` → hostname: `accounts.google.com`, domain: `google.com`

## Duplicate Detection Logic

### Exact Duplicates (Very High Confidence)
Groups entries where ALL of these match:
- Normalized domain
- Username (case-insensitive)
- Password (compared via fingerprint)

Also catches: same name + same username + same password.

### Near Duplicates (High/Medium Confidence)
Pairs entries based on:
- **High**: Same domain + same username, different password (likely an update)
- **High**: Same domain + same password, similar title
- **Medium**: Same domain, similar title, different username
- **Medium**: Same credentials, different domain

Title similarity uses Levenshtein distance with a 0.7 threshold.

### Reused Passwords
Groups entries by SHA-256 password hash, then filters for groups spanning 2+ distinct domains. Sorted by affected site count (highest risk first).

### Incomplete & Stale Entries
- **Incomplete**: Missing URL, username, or password
- **Stale**: Same domain + username exists with a newer `updatedAt` timestamp

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Landing page
│   ├── dashboard/          # Dashboard with stats & progress
│   ├── import/             # File upload & format selection
│   ├── review/
│   │   ├── exact-duplicates/
│   │   ├── near-duplicates/
│   │   ├── reused-passwords/
│   │   ├── by-website/
│   │   └── incomplete/
│   └── export/             # Export clean CSV/JSON/report
├── components/
│   ├── ui/                 # Base UI primitives (Button, Card, Badge, etc.)
│   ├── layout/             # Sidebar & AppShell
│   └── review/             # Entry cards, comparison, group lists
└── lib/
    ├── schema.ts           # Zod schemas & TypeScript types
    ├── domain.ts           # Domain normalization logic
    ├── store.ts            # Zustand state management
    ├── export.ts           # CSV/JSON/report export utilities
    ├── demo-data.ts        # Realistic seed data for development
    ├── utils.ts            # Tailwind cn() helper
    └── parsers/
        ├── index.ts        # Parser registry & auto-detection
        ├── base.ts         # Shared CSV parsing & entry builder
        ├── bitwarden-csv.ts
        ├── bitwarden-json.ts
        ├── chrome-csv.ts
        ├── onepassword-csv.ts
        └── generic-csv.ts
```

## Tech Stack

- **Next.js 15** with App Router
- **TypeScript** with strict mode
- **Tailwind CSS v4**
- **Radix UI** primitives (Dialog, Tabs, Progress, etc.)
- **Zustand** for client-side state management
- **Zod** for schema validation
- **Lucide** for icons

## License

MIT
