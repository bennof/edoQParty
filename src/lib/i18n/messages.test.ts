// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { describe, expect, it } from "vitest";
import { messages, translate, type MessageKey } from "./messages";

describe("translation catalogs", () => {
  it("provides every English message in German", () => {
    expect(Object.keys(messages.de).sort()).toEqual(
      Object.keys(messages.en).sort(),
    );
  });

  it("translates UI labels for both supported locales", () => {
    const keys: MessageKey[] = ["addTeam", "startGame", "points", "language"];

    for (const key of keys) {
      expect(translate("en", key)).not.toBe("");
      expect(translate("de", key)).not.toBe("");
    }
    expect(translate("en", "addTeam")).toBe("Add team");
    expect(translate("de", "addTeam")).toBe("Team hinzufügen");
  });
});
