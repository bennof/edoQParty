// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { writable } from "svelte/store";

export type GameSettings = {
  /** Show a countdown bar while a question is open. */
  timerEnabled: boolean;
  /** Countdown length in whole seconds. */
  timerSeconds: number;
};

export const TIMER_MIN_SECONDS = 1;
export const TIMER_MAX_SECONDS = 600;
export const DEFAULT_SETTINGS: GameSettings = {
  timerEnabled: false,
  timerSeconds: 30,
};

// Namespaced, because other apps may run on the same host (origin).
const STORAGE_KEY = "edoJeopardy.settings";

/** Rounds and clamps a timer value; returns null if it is not a number. */
export function normalizeTimerSeconds(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return Math.min(TIMER_MAX_SECONDS, Math.max(TIMER_MIN_SECONDS, Math.round(value)));
}

/** Turns stored or untrusted data into valid settings, falling back to defaults. */
export function normalizeSettings(value: unknown): GameSettings {
  const data = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    timerEnabled:
      typeof data.timerEnabled === "boolean" ? data.timerEnabled : DEFAULT_SETTINGS.timerEnabled,
    timerSeconds: normalizeTimerSeconds(data.timerSeconds) ?? DEFAULT_SETTINGS.timerSeconds,
  };
}

function loadSettings(): GameSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return normalizeSettings(saved ? JSON.parse(saved) : null);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export const settings = writable<GameSettings>(loadSettings());

export function updateSettings(patch: Partial<GameSettings>): void {
  settings.update((current) => {
    const next = normalizeSettings({ ...current, ...patch });
    // Keep the old value if the patch contained an invalid number.
    if (patch.timerSeconds !== undefined && normalizeTimerSeconds(patch.timerSeconds) === null) {
      next.timerSeconds = current.timerSeconds;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Settings still work for this session when browser storage is unavailable.
    }
    return next;
  });
}
