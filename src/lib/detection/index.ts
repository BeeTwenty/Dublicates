import type {
  CredentialEntry,
  DuplicateGroup,
  ReusedPasswordGroup,
  WebsiteGroup,
  IncompleteEntry,
  AnalysisResult,
} from "../schema";

// Safe internal hash for password comparison — never logs or exposes plaintext
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Synchronous fingerprint for grouping (NOT cryptographic — just for dedup key)
function quickFingerprint(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return hash.toString(36);
}

function similarity(a: string, b: string): number {
  if (a === b) return 1;
  if (!a || !b) return 0;
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  if (la === lb) return 1;
  if (la.includes(lb) || lb.includes(la)) return 0.8;

  // Levenshtein-based similarity for short strings
  const maxLen = Math.max(la.length, lb.length);
  if (maxLen === 0) return 1;
  const dist = levenshtein(la, lb);
  return 1 - dist / maxLen;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function findExactDuplicates(entries: CredentialEntry[]): DuplicateGroup[] {
  const groups = new Map<string, CredentialEntry[]>();

  for (const entry of entries) {
    // Key: hostname (not normalizedDomain) + username + password fingerprint
    // This ensures different subdomains (ai.example.com vs tooljet.example.com) are NOT grouped together
    const host = entry.hostname || entry.normalizedDomain;
    // Skip entries with no domain — they can't be meaningfully grouped as site duplicates
    if (!host) continue;
    const key1 = `${host}|${entry.username.toLowerCase()}|${quickFingerprint(entry.password)}`;
    if (!groups.has(key1)) groups.set(key1, []);
    groups.get(key1)!.push(entry);
  }

  const duplicates: DuplicateGroup[] = [];
  let groupId = 0;

  for (const [, group] of groups) {
    if (group.length < 2) continue;
    duplicates.push({
      id: `exact_${++groupId}`,
      type: "exact",
      confidence: "very-high",
      reason: "Same site, username, and password",
      entries: group,
    });
  }

  // Also check: same name + same username + same password
  const groups2 = new Map<string, CredentialEntry[]>();
  for (const entry of entries) {
    const key = `${entry.name.toLowerCase()}|${entry.username.toLowerCase()}|${quickFingerprint(entry.password)}`;
    if (!groups2.has(key)) groups2.set(key, []);
    groups2.get(key)!.push(entry);
  }

  const existingIds = new Set(duplicates.flatMap((d) => d.entries.map((e) => e.id)));

  for (const [, group] of groups2) {
    if (group.length < 2) continue;
    // Skip if all entries already in an exact group
    if (group.every((e) => existingIds.has(e.id))) continue;
    duplicates.push({
      id: `exact_${++groupId}`,
      type: "exact",
      confidence: "very-high",
      reason: "Same name, username, and password",
      entries: group,
    });
  }

  return duplicates;
}

export function findNearDuplicates(entries: CredentialEntry[]): DuplicateGroup[] {
  const duplicates: DuplicateGroup[] = [];
  let groupId = 0;
  const processed = new Set<string>();

  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const a = entries[i];
      const b = entries[j];
      const pairKey = [a.id, b.id].sort().join("|");
      if (processed.has(pairKey)) continue;

      const aHost = a.hostname || a.normalizedDomain;
      const bHost = b.hostname || b.normalizedDomain;
      const sameHost = aHost === bHost && aHost !== "";
      const sameDomain = a.normalizedDomain === b.normalizedDomain && a.normalizedDomain !== "";
      const sameUsername = a.username.toLowerCase() === b.username.toLowerCase() && a.username !== "";
      const samePassword = a.password === b.password && a.password !== "";
      const similarTitle = similarity(a.name, b.name) > 0.7;

      let confidence: "high" | "medium" | "low" | null = null;
      let reason = "";

      if (sameHost && sameUsername && !samePassword) {
        confidence = "high";
        reason = "Same site and username, different password (possible update)";
      } else if (sameHost && similarTitle && !sameUsername) {
        confidence = "medium";
        reason = "Same site, similar title, different username";
      } else if (sameDomain && !sameHost && sameUsername && samePassword) {
        // Different subdomains of same domain with same credentials — likely a near duplicate
        confidence = "medium";
        reason = "Same domain (different subdomain), same credentials";
      } else if (sameUsername && samePassword && !sameDomain && a.normalizedDomain && b.normalizedDomain) {
        confidence = "medium";
        reason = "Same credentials, different domain";
      } else if (sameHost && similarTitle && samePassword && !sameUsername) {
        confidence = "high";
        reason = "Same site and password, similar title";
      }

      if (confidence) {
        processed.add(pairKey);
        // Try to merge into existing group
        const existing = duplicates.find(
          (d) => d.entries.some((e) => e.id === a.id) || d.entries.some((e) => e.id === b.id)
        );
        if (existing) {
          if (!existing.entries.find((e) => e.id === a.id)) existing.entries.push(a);
          if (!existing.entries.find((e) => e.id === b.id)) existing.entries.push(b);
        } else {
          duplicates.push({
            id: `near_${++groupId}`,
            type: "near",
            confidence,
            reason,
            entries: [a, b],
          });
        }
      }
    }
  }

  return duplicates;
}

export async function findReusedPasswords(entries: CredentialEntry[]): Promise<ReusedPasswordGroup[]> {
  const hashMap = new Map<string, CredentialEntry[]>();

  for (const entry of entries) {
    if (!entry.password) continue;
    const hash = await hashPassword(entry.password);
    if (!hashMap.has(hash)) hashMap.set(hash, []);
    hashMap.get(hash)!.push(entry);
  }

  const groups: ReusedPasswordGroup[] = [];
  let groupId = 0;

  for (const [hash, group] of hashMap) {
    // Only flag if same password across DIFFERENT domains
    const domains = [...new Set(group.map((e) => e.normalizedDomain).filter(Boolean))];
    if (domains.length < 2) continue;

    groups.push({
      id: `reuse_${++groupId}`,
      passwordHash: hash.slice(0, 12) + "...", // truncate for display
      domains,
      entries: group,
      count: domains.length,
    });
  }

  return groups.sort((a, b) => b.count - a.count);
}

export function groupByWebsite(entries: CredentialEntry[], byHostname = false): WebsiteGroup[] {
  const groups = new Map<string, CredentialEntry[]>();

  for (const entry of entries) {
    const key = byHostname
      ? (entry.hostname || "(no domain)")
      : (entry.normalizedDomain || "(no domain)");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(entry);
  }

  return Array.from(groups.entries())
    .map(([domain, groupEntries]) => ({
      domain,
      normalizedDomain: byHostname ? (groupEntries[0]?.normalizedDomain || domain) : domain,
      entries: groupEntries,
      hasDuplicates: groupEntries.length > 1,
    }))
    .sort((a, b) => b.entries.length - a.entries.length);
}

export function findIncompleteEntries(entries: CredentialEntry[]): IncompleteEntry[] {
  const results: IncompleteEntry[] = [];

  // Build a map of domain+username to entries for staleness checks
  const domainUserMap = new Map<string, CredentialEntry[]>();
  for (const entry of entries) {
    if (!entry.normalizedDomain || !entry.username) continue;
    const key = `${entry.normalizedDomain}|${entry.username.toLowerCase()}`;
    if (!domainUserMap.has(key)) domainUserMap.set(key, []);
    domainUserMap.get(key)!.push(entry);
  }

  for (const entry of entries) {
    const missingFields: string[] = [];
    if (!entry.url) missingFields.push("URL");
    if (!entry.username) missingFields.push("Username");
    if (!entry.password) missingFields.push("Password");

    let possiblyStale = false;
    let staleReason: string | undefined;

    // Check staleness: same domain+username but older date
    if (entry.normalizedDomain && entry.username && entry.updatedAt) {
      const key = `${entry.normalizedDomain}|${entry.username.toLowerCase()}`;
      const siblings = domainUserMap.get(key) || [];
      if (siblings.length > 1) {
        const entryDate = new Date(entry.updatedAt).getTime();
        const newer = siblings.find((s) => {
          if (s.id === entry.id || !s.updatedAt) return false;
          return new Date(s.updatedAt).getTime() > entryDate;
        });
        if (newer) {
          possiblyStale = true;
          staleReason = "A newer entry exists for the same site and username";
        }
      }
    }

    if (missingFields.length > 0 || possiblyStale) {
      results.push({ entry, missingFields, possiblyStale, staleReason });
    }
  }

  return results;
}

export async function analyzeEntries(entries: CredentialEntry[]): Promise<AnalysisResult> {
  // Only analyze login entries for duplicates/reused passwords
  const loginEntries = entries.filter((e) => e.entryType === "login");

  const exactDuplicates = findExactDuplicates(loginEntries);
  const nearDuplicates = findNearDuplicates(loginEntries);
  const reusedPasswords = await findReusedPasswords(loginEntries);
  const websiteGroups = groupByWebsite(loginEntries);
  const incompleteEntries = findIncompleteEntries(loginEntries);

  const uniqueDomains = new Set(loginEntries.map((e) => e.normalizedDomain).filter(Boolean));

  return {
    totalEntries: entries.length,
    uniqueDomains: uniqueDomains.size,
    exactDuplicates,
    nearDuplicates,
    reusedPasswords,
    websiteGroups,
    incompleteEntries,
  };
}
