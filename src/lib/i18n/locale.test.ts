// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { afterEach, describe, expect, it, vi } from "vitest";
import { get } from "svelte/store";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("locale storage", () => {
  it("keeps language switching functional when storage is blocked", async () => {
    vi.stubGlobal("localStorage", {
      getItem() { throw new Error("Storage blocked"); },
      setItem() { throw new Error("Storage blocked"); },
    });
    const { locale, setLocale, t } = await import("./locale");
    expect(get(locale)).toBe("de");
    expect(() => setLocale("en")).not.toThrow();
    expect(get(t)("addTeam")).toBe("Add team");
  });

  it("restores and saves the selected language", async () => {
    const setItem = vi.fn();
    vi.stubGlobal("localStorage", { getItem: () => "en", setItem });
    const { locale, setLocale } = await import("./locale");
    expect(get(locale)).toBe("en");
    setLocale("de");
    expect(setItem).toHaveBeenCalledWith("edoJeopardy.locale", "de");
  });
});
