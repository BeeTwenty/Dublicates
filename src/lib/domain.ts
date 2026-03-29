/** Domain normalization: extract, clean, and group domains from URLs. */

export interface DomainInfo {
  raw: string;
  hostname: string;
  domain: string;
  normalizedDomain: string;
}

const COMMON_PREFIXES = ["www.", "www1.", "www2.", "m.", "mobile."];

// Known multi-part TLDs
const MULTI_PART_TLDS = new Set([
  "co.uk", "co.jp", "co.kr", "co.nz", "co.za", "co.in", "co.id",
  "com.au", "com.br", "com.cn", "com.mx", "com.sg", "com.tw", "com.hk",
  "org.uk", "org.au", "net.au", "gov.uk", "ac.uk", "edu.au",
]);

export function extractDomainInfo(url: string): DomainInfo {
  const raw = url.trim();
  if (!raw) {
    return { raw: "", hostname: "", domain: "", normalizedDomain: "" };
  }

  let hostname = raw.toLowerCase();

  // Strip protocol
  hostname = hostname.replace(/^https?:\/\//, "");
  // Strip path, query, fragment
  hostname = hostname.split(/[/?#]/)[0];
  // Strip port
  hostname = hostname.split(":")[0];
  // Strip trailing dot
  hostname = hostname.replace(/\.$/, "");

  const fullHostname = hostname;

  // Strip common prefixes for normalized form
  let stripped = hostname;
  for (const prefix of COMMON_PREFIXES) {
    if (stripped.startsWith(prefix)) {
      stripped = stripped.slice(prefix.length);
      break;
    }
  }

  const normalizedDomain = extractRegistrableDomain(stripped);

  return {
    raw,
    hostname: fullHostname,
    domain: stripped,
    normalizedDomain,
  };
}

function extractRegistrableDomain(hostname: string): string {
  const parts = hostname.split(".");
  if (parts.length <= 2) return hostname;

  // Check for multi-part TLD
  const lastTwo = parts.slice(-2).join(".");
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length > 2) {
    return parts.slice(-3).join(".");
  }

  return parts.slice(-2).join(".");
}

export function areSameDomain(a: string, b: string): boolean {
  const infoA = extractDomainInfo(a);
  const infoB = extractDomainInfo(b);
  return (
    infoA.normalizedDomain === infoB.normalizedDomain &&
    infoA.normalizedDomain !== ""
  );
}
