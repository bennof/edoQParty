// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import type { Locale } from "../i18n/messages";

/** Name of the optional file with the legal links, next to index.html. */
export const LEGAL_FILE = "legal.json";

export type LegalLinks = {
  imprint?: string;
  privacy?: string;
};

type LegalKey = keyof LegalLinks;

/** A link is either a URL for all languages or an object with one URL per language. */
function pickUrl(value: unknown, locale: Locale): string | undefined {
  const candidate =
    typeof value === "string"
      ? value
      : typeof value === "object" && value !== null
        ? ((value as Record<string, unknown>)[locale] ?? Object.values(value)[0])
        : undefined;

  if (typeof candidate !== "string") return undefined;
  const url = candidate.trim();
  // Only web links and relative paths: no "javascript:" or "data:" URLs from a JSON file.
  if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:/i.test(url)) return undefined;
  return url;
}

/**
 * Reads the legal links from the parsed content of legal.json:
 *
 *   { "imprint": "https://example.org/impressum",
 *     "privacy": { "de": "https://example.org/datenschutz", "en": "https://example.org/privacy" } }
 *
 * Missing or invalid entries are left out.
 */
export function parseLegalLinks(value: unknown, locale: Locale): LegalLinks {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};

  const links: LegalLinks = {};
  for (const key of ["imprint", "privacy"] as const satisfies LegalKey[]) {
    const url = pickUrl((value as Record<string, unknown>)[key], locale);
    if (url) links[key] = url;
  }
  return links;
}

/** Loads legal.json. Returns the raw content, or null if it is missing or not valid JSON. */
export async function loadLegalFile(url: string): Promise<unknown> {
  try {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    // Missing file (or a server that answers with index.html): the app just shows no links.
    return null;
  }
}
