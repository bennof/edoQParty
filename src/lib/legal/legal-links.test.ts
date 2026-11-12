// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { describe, expect, it } from "vitest";
import { parseLegalLinks } from "./legal-links";

describe("parseLegalLinks", () => {
  it("accepts one URL for all languages", () => {
    expect(parseLegalLinks({ imprint: "https://example.org/impressum" }, "de")).toEqual({
      imprint: "https://example.org/impressum",
    });
  });

  it("picks the URL for the current language", () => {
    const value = { privacy: { de: "https://example.org/de", en: "https://example.org/en" } };
    expect(parseLegalLinks(value, "en").privacy).toBe("https://example.org/en");
    expect(parseLegalLinks(value, "de").privacy).toBe("https://example.org/de");
  });

  it("falls back to the first URL if the language is missing", () => {
    expect(parseLegalLinks({ privacy: { de: "https://example.org/de" } }, "en").privacy).toBe(
      "https://example.org/de",
    );
  });

  it("allows relative paths", () => {
    expect(parseLegalLinks({ imprint: "../impressum/" }, "de").imprint).toBe("../impressum/");
  });

  it("rejects other schemes", () => {
    expect(parseLegalLinks({ imprint: "javascript:alert(1)", privacy: "data:text/html,x" }, "de")).toEqual({});
  });

  it("ignores invalid content", () => {
    expect(parseLegalLinks(null, "de")).toEqual({});
    expect(parseLegalLinks([], "de")).toEqual({});
    expect(parseLegalLinks({ imprint: 42, privacy: "" }, "de")).toEqual({});
  });
});
