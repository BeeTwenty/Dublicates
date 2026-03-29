import type { CredentialEntry } from "./schema";
import { extractDomainInfo } from "./domain";

let demoId = 0;
function id() {
  return `demo_${++demoId}`;
}

function entry(
  overrides: Partial<CredentialEntry> & { url: string }
): CredentialEntry {
  const info = extractDomainInfo(overrides.url);
  return {
    id: id(),
    source: "bitwarden-csv",
    entryType: overrides.entryType || "login",
    name: overrides.name || info.domain,
    username: overrides.username || "",
    password: overrides.password || "",
    url: overrides.url,
    domain: info.domain,
    normalizedDomain: info.normalizedDomain,
    hostname: info.hostname,
    folder: overrides.folder,
    notes: overrides.notes,
    createdAt: overrides.createdAt,
    updatedAt: overrides.updatedAt,
    tags: overrides.tags,
    rawRecord: undefined,
  };
}

export function generateDemoData(): CredentialEntry[] {
  return [
    // ---- EXACT DUPLICATES: Google ----
    entry({
      name: "Google",
      username: "john.doe@gmail.com",
      password: "SuperSecure123!",
      url: "https://accounts.google.com",
      folder: "Personal",
      createdAt: "2023-01-15T10:00:00Z",
      updatedAt: "2024-06-01T12:00:00Z",
    }),
    entry({
      name: "Google Account",
      username: "john.doe@gmail.com",
      password: "SuperSecure123!",
      url: "https://accounts.google.com/signin",
      folder: "Personal",
      createdAt: "2023-06-20T08:00:00Z",
      updatedAt: "2024-06-01T12:00:00Z",
    }),

    // ---- EXACT DUPLICATES: GitHub ----
    entry({
      name: "GitHub",
      username: "johndoe",
      password: "gh_T0kenPa$$w0rd!",
      url: "https://github.com/login",
      folder: "Dev",
      createdAt: "2022-11-01T09:00:00Z",
      updatedAt: "2024-03-15T14:00:00Z",
    }),
    entry({
      name: "GitHub",
      username: "johndoe",
      password: "gh_T0kenPa$$w0rd!",
      url: "https://github.com",
      folder: "Dev",
      createdAt: "2023-02-10T11:00:00Z",
      updatedAt: "2024-03-15T14:00:00Z",
    }),

    // ---- NEAR DUPLICATES: Amazon (different passwords = possible update) ----
    entry({
      name: "Amazon",
      username: "john.doe@gmail.com",
      password: "OldAmazonPass1!",
      url: "https://www.amazon.com",
      folder: "Shopping",
      createdAt: "2021-05-01T10:00:00Z",
      updatedAt: "2022-01-01T10:00:00Z",
    }),
    entry({
      name: "Amazon",
      username: "john.doe@gmail.com",
      password: "NewAmazonPass2@",
      url: "https://www.amazon.com",
      folder: "Shopping",
      createdAt: "2021-05-01T10:00:00Z",
      updatedAt: "2024-08-01T10:00:00Z",
    }),

    // ---- REUSED PASSWORDS: Same password across multiple sites ----
    entry({
      name: "Netflix",
      username: "john.doe@gmail.com",
      password: "Reused_Pass_123!",
      url: "https://www.netflix.com",
      folder: "Entertainment",
      updatedAt: "2024-01-01T10:00:00Z",
    }),
    entry({
      name: "Spotify",
      username: "john.doe@gmail.com",
      password: "Reused_Pass_123!",
      url: "https://accounts.spotify.com",
      folder: "Entertainment",
      updatedAt: "2024-01-01T10:00:00Z",
    }),
    entry({
      name: "Disney Plus",
      username: "john.doe@gmail.com",
      password: "Reused_Pass_123!",
      url: "https://www.disneyplus.com",
      folder: "Entertainment",
      updatedAt: "2024-02-15T10:00:00Z",
    }),

    // ---- MULTIPLE ACCOUNTS: Twitter/X ----
    entry({
      name: "Twitter Personal",
      username: "john_personal",
      password: "Tw1tter_Personal!",
      url: "https://twitter.com",
      folder: "Social",
      updatedAt: "2024-05-01T10:00:00Z",
    }),
    entry({
      name: "Twitter Work",
      username: "john_company",
      password: "Tw1tter_W0rk!",
      url: "https://x.com",
      folder: "Work",
      updatedAt: "2024-07-01T10:00:00Z",
    }),

    // ---- INCOMPLETE ENTRIES ----
    entry({
      name: "Old Forum",
      username: "johndoe2004",
      password: "",
      url: "https://forum.example.com",
      notes: "Can't remember password",
    }),
    entry({
      name: "Unknown Site",
      username: "john@email.com",
      password: "SomePass99!",
      url: "",
    }),
    entry({
      name: "",
      username: "",
      password: "OrphanedPassword!",
      url: "https://mystery-site.com",
    }),

    // ---- MORE REUSED PASSWORDS: Work accounts ----
    entry({
      name: "Slack",
      username: "john.doe@company.com",
      password: "W0rkP@ssword!",
      url: "https://company.slack.com",
      folder: "Work",
      updatedAt: "2024-04-01T10:00:00Z",
    }),
    entry({
      name: "Jira",
      username: "john.doe@company.com",
      password: "W0rkP@ssword!",
      url: "https://company.atlassian.net",
      folder: "Work",
      updatedAt: "2024-04-01T10:00:00Z",
    }),
    entry({
      name: "Confluence",
      username: "john.doe@company.com",
      password: "W0rkP@ssword!",
      url: "https://company.atlassian.net/wiki",
      folder: "Work",
      updatedAt: "2024-04-01T10:00:00Z",
    }),

    // ---- STALE ENTRY: LinkedIn ----
    entry({
      name: "LinkedIn",
      username: "john.doe@gmail.com",
      password: "L1nked1n_Old!",
      url: "https://www.linkedin.com",
      folder: "Professional",
      createdAt: "2020-01-01T10:00:00Z",
      updatedAt: "2020-06-01T10:00:00Z",
    }),
    entry({
      name: "LinkedIn",
      username: "john.doe@gmail.com",
      password: "L1nked1n_New_2024!",
      url: "https://www.linkedin.com",
      folder: "Professional",
      createdAt: "2020-01-01T10:00:00Z",
      updatedAt: "2024-09-01T10:00:00Z",
    }),

    // ---- CLEAN UNIQUE ENTRIES ----
    entry({
      name: "Bank of America",
      username: "john.doe",
      password: "V3ry$ecur3B@nk!",
      url: "https://www.bankofamerica.com",
      folder: "Finance",
      updatedAt: "2024-08-01T10:00:00Z",
    }),
    entry({
      name: "Dropbox",
      username: "johndoe@gmail.com",
      password: "Dr0pb0x_Un1que!",
      url: "https://www.dropbox.com",
      folder: "Cloud",
      updatedAt: "2024-07-15T10:00:00Z",
    }),
    entry({
      name: "Reddit",
      username: "throwaway_john",
      password: "R3dd1t_S3cure!",
      url: "https://www.reddit.com",
      folder: "Social",
      updatedAt: "2024-06-01T10:00:00Z",
    }),
    entry({
      name: "Steam",
      username: "john_gamer",
      password: "St3am_G@mer!",
      url: "https://store.steampowered.com",
      folder: "Gaming",
      updatedAt: "2024-05-01T10:00:00Z",
    }),
    entry({
      name: "AWS Console",
      username: "john.doe@company.com",
      password: "AWS_Pr0d_Acc3ss!",
      url: "https://console.aws.amazon.com",
      folder: "Work",
      updatedAt: "2024-09-01T10:00:00Z",
    }),

    // ---- NEAR DUPLICATE: Similar titles ----
    entry({
      name: "Microsoft Account",
      username: "john.doe@outlook.com",
      password: "M$_Acc0unt_2024!",
      url: "https://login.microsoftonline.com",
      folder: "Personal",
      updatedAt: "2024-08-01T10:00:00Z",
    }),
    entry({
      name: "Microsoft 365",
      username: "john.doe@company.com",
      password: "M$_W0rk_365!",
      url: "https://login.microsoftonline.com",
      folder: "Work",
      updatedAt: "2024-08-15T10:00:00Z",
    }),
  ];
}
