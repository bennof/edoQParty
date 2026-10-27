// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { afterEach, describe, expect, it, vi } from "vitest";
import { get } from "svelte/store";
import { DEFAULT_SETTINGS, normalizeSettings, normalizeTimerSeconds } from "./settings";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("normalizeSettings", () => {
  it("falls back to defaults for missing or invalid data", () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({ timerEnabled: "yes", timerSeconds: "10" })).toEqual(DEFAULT_SETTINGS);
  });

  it("rounds and clamps the timer", () => {
    expect(normalizeTimerSeconds(12.4)).toBe(12);
    expect(normalizeTimerSeconds(0)).toBe(1);
    expect(normalizeTimerSeconds(99999)).toBe(600);
    expect(normalizeTimerSeconds(NaN)).toBeNull();
  });
});

describe("settings store", () => {
  it("restores, updates and saves settings", async () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify({ timerEnabled: true, timerSeconds: 20 }),
      setItem,
    });
    const { settings, updateSettings } = await import("./settings");
    expect(get(settings)).toEqual({ timerEnabled: true, timerSeconds: 20 });

    updateSettings({ timerSeconds: 45 });
    expect(get(settings).timerSeconds).toBe(45);
    expect(setItem).toHaveBeenLastCalledWith(
      "edoJeopardy.settings",
      JSON.stringify({ timerEnabled: true, timerSeconds: 45 }),
    );

    updateSettings({ timerSeconds: NaN });
    expect(get(settings).timerSeconds).toBe(45);
  });

  it("works when storage is blocked", async () => {
    vi.stubGlobal("localStorage", {
      getItem() { throw new Error("blocked"); },
      setItem() { throw new Error("blocked"); },
    });
    const { settings, updateSettings } = await import("./settings");
    expect(get(settings)).toEqual(DEFAULT_SETTINGS);
    expect(() => updateSettings({ timerEnabled: true })).not.toThrow();
    expect(get(settings).timerEnabled).toBe(true);
  });
});
