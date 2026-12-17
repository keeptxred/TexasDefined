import data from "./texas-icons-authority-20261217.json";
import type { TexasIconAuthorityContext, TexasIconResearchProfile } from "./texas-icons-types";

const REVIEWED_AT = "2026-12-17";
const contexts: Readonly<Record<string, Omit<TexasIconAuthorityContext, "reviewedAt">>> = data;

export function enrichTexasIconAuthorityContext(profile: TexasIconResearchProfile): TexasIconResearchProfile {
  const context = Object.hasOwn(contexts, profile.slug) ? contexts[profile.slug] : undefined;
  return context ? { ...profile, authorityContext: { ...context, reviewedAt: REVIEWED_AT } } : profile;
}

export function texasIconAuthorityLastmod(path: string): string | undefined {
  const prefix = "/texas-icons/";
  return path.startsWith(prefix) && Object.hasOwn(contexts, path.slice(prefix.length)) ? REVIEWED_AT : undefined;
}
