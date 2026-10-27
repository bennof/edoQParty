// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { describe, expect, it, vi } from "vitest";
import {
  loadQuizDirectory,
  mergeQuizCollections,
  parseDirectoryListing,
} from "./quiz-directory";

const quiz = {
  categories: [
    {
      title: "Category",
      questions: [{ value: 100, question: "Question", answer: "Answer" }],
    },
  ],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

describe("parseDirectoryListing", () => {
  it("returns sorted JSON files from an nginx autoindex listing", () => {
    const listing = [
      { name: "z.json", type: "file", mtime: "Tue, 27 Oct 2026 10:00:00 GMT", size: 10 },
      { name: "sub", type: "directory", mtime: "Tue, 27 Oct 2026 10:00:00 GMT" },
      { name: "notes.txt", type: "file", mtime: "Tue, 27 Oct 2026 10:00:00 GMT", size: 5 },
      { name: "A.JSON", type: "file", mtime: "Tue, 27 Oct 2026 10:00:00 GMT", size: 10 },
      { name: "index.json", type: "file", mtime: "Tue, 27 Oct 2026 10:00:00 GMT", size: 10 },
    ];
    expect(parseDirectoryListing(listing)).toEqual(["A.JSON", "z.json"]);
  });

  it("rejects listings that are not arrays", () => {
    expect(() => parseDirectoryListing({})).toThrow("array");
  });
});

describe("mergeQuizCollections", () => {
  it("keeps existing quizzes and renames duplicates", () => {
    const merged = mergeQuizCollections(
      { Physik: quiz, "Physik (more)": quiz },
      { Physik: quiz, Neu: quiz },
      "more.json",
    );
    expect(Object.keys(merged)).toEqual(["Physik", "Physik (more)", "Physik (more 2)", "Neu"]);
  });
});

describe("loadQuizDirectory", () => {
  it("loads all listed files and reports broken ones", async () => {
    const files: Record<string, Response> = {
      "/quizzes/index.json": jsonResponse([
        { name: "a.json", type: "file" },
        { name: "my quiz.json", type: "file" },
        { name: "broken.json", type: "file" },
      ]),
      "/quizzes/a.json": jsonResponse({ Physik: quiz }),
      "/quizzes/my%20quiz.json": jsonResponse(quiz),
      "/quizzes/broken.json": jsonResponse({ nope: true }),
    };
    const fetchFn = vi.fn(async (url: string | URL | Request) => files[String(url)] ?? jsonResponse(null, 404));
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = await loadQuizDirectory("/quizzes/index.json", fetchFn as typeof fetch);

    expect(Object.keys(result.games)).toEqual(["Physik", "my quiz"]);
    expect(result.failedFiles).toEqual(["broken.json"]);
  });

  it("fails when the listing cannot be loaded", async () => {
    const fetchFn = vi.fn(async () => jsonResponse(null, 403));
    await expect(loadQuizDirectory("/quizzes/index.json", fetchFn as typeof fetch)).rejects.toThrow("403");
  });

  it("fails when no file contains a valid quiz", async () => {
    const fetchFn = vi.fn(async () => jsonResponse([]));
    await expect(loadQuizDirectory("/quizzes/index.json", fetchFn as typeof fetch)).rejects.toThrow("no valid");
  });
});
