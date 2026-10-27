// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { derived, writable } from "svelte/store";
import { translate, type Locale, type MessageKey } from "./messages";

// Namespaced, because other apps may run on the same host (origin).
const STORAGE_KEY = "edoJeopardy.locale";

function getInitialLocale(): Locale {
  try {
    const savedLocale = localStorage.getItem(STORAGE_KEY);
    return savedLocale === "en" || savedLocale === "de" ? savedLocale : "de";
  } catch {
    return "de";
  }
}

export const locale = writable<Locale>(getInitialLocale());
export const t = derived(locale, ($locale) => (key: MessageKey) =>
  translate($locale, key),
);

export function setLocale(nextLocale: Locale): void {
  locale.set(nextLocale);
  try {
    localStorage.setItem(STORAGE_KEY, nextLocale);
  } catch {
    // Language switching still works when browser storage is unavailable.
  }
}
