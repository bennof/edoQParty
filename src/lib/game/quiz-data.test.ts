// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

// This test runs in Node and reads the bundled quiz files from disk.
/// <reference types="node" />

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseQuizCollection, parseUploadedQuiz } from "./quiz-data";

const quiz = {
  categories: [
    {
      title: "Category",
      questions: [{ value: 100, question: "Question", answer: "Answer" }],
    },
  ],
};

describe("quiz data parsing", () => {
  it("accepts a named quiz collection", () => {
    expect(parseQuizCollection({ History: quiz })).toEqual({ History: quiz });
  });

  it("accepts a standalone quiz", () => {
    expect(parseQuizCollection(quiz)).toEqual({ Quiz: quiz });
  });

  it("rejects malformed quiz data", () => {
    expect(() => parseQuizCollection({ History: { categories: [] } })).toThrow(
      "Quiz data must contain at least one valid quiz.",
    );
  });

  it("uses an uploaded standalone quiz filename as its name", () => {
    expect(parseUploadedQuiz(quiz, "science.JSON")).toEqual({
      science: quiz,
    });
  });
});

describe("quiz data edge cases", () => {
  it("rejects empty categories and blank content", () => {
    for (const invalid of [
      { categories: [{ title: "Category", questions: [] }] },
      { categories: [{ ...quiz.categories[0], title: "  " }] },
      { " ": quiz },
    ]) {
      expect(() => parseQuizCollection(invalid)).toThrow();
    }
  });

  it("rejects invalid points and blank questions or answers", () => {
    for (const patch of [
      { value: Infinity }, { value: NaN }, { value: 0 }, { value: -100 },
      { question: " " }, { answer: "\n" },
    ]) {
      const invalid = { categories: [{ title: "Category", questions: [
        { ...quiz.categories[0]!.questions[0], ...patch },
      ] }] };
      expect(() => parseQuizCollection(invalid)).toThrow();
    }
  });
});

it("validates the bundled quizzes", () => {
  const directory = new URL("../../../public/quizzes/", import.meta.url);
  const files = readdirSync(directory).filter((name) => name.endsWith(".json"));
  expect(files.length).toBeGreaterThan(0);
  for (const filename of files) {
    const data: unknown = JSON.parse(readFileSync(new URL(filename, directory), "utf8"));
    expect(Object.keys(parseQuizCollection(data)).length).toBeGreaterThan(0);
  }
});
