// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import type { Quiz, QuizCollection } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isQuiz(value: unknown): value is Quiz {
  if (
    !isRecord(value) ||
    !Array.isArray(value.categories) ||
    value.categories.length === 0
  ) {
    return false;
  }

  return value.categories.every(
    (category) =>
      isRecord(category) &&
      typeof category.title === "string" &&
      category.title.trim().length > 0 &&
      Array.isArray(category.questions) &&
      category.questions.length > 0 &&
      category.questions.every(
        (question) =>
          isRecord(question) &&
          typeof question.value === "number" &&
          Number.isFinite(question.value) &&
          question.value > 0 &&
          typeof question.question === "string" &&
          question.question.trim().length > 0 &&
          typeof question.answer === "string" &&
          question.answer.trim().length > 0,
      ),
  );
}

export function parseQuizCollection(value: unknown): QuizCollection {
  if (isQuiz(value)) return { Quiz: value };
  if (!isRecord(value)) throw new Error("Quiz data must be a JSON object.");

  const entries = Object.entries(value);
  if (entries.length === 0 || entries.some(([name, quiz]) => !name.trim() || !isQuiz(quiz))) {
    throw new Error("Quiz data must contain at least one valid quiz.");
  }

  return value as QuizCollection;
}

export function parseUploadedQuiz(
  value: unknown,
  filename: string,
): QuizCollection {
  if (isQuiz(value)) {
    const name = filename.replace(/\.json$/i, "").trim();
    if (!name) throw new Error("The quiz file must have a name.");
    return { [name]: value };
  }

  return parseQuizCollection(value);
}
