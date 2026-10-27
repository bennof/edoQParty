// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { parseUploadedQuiz } from "./quiz-data";
import type { QuizCollection } from "./types";

/** Name of the directory listing inside the quiz directory. */
export const INDEX_FILE = "index.json";

export type QuizDirectory = {
  games: QuizCollection;
  /** Files that were listed but could not be loaded or parsed. */
  failedFiles: string[];
};

/**
 * Reads a directory listing in nginx `autoindex_format json` format and
 * returns the names of all `.json` quiz files, sorted by name.
 * `index.json` itself is skipped, because it is the listing, not a quiz.
 *
 * Example entry: { "name": "test.json", "type": "file", "mtime": "...", "size": 123 }
 */
export function parseDirectoryListing(value: unknown): string[] {
  if (!Array.isArray(value)) {
    throw new Error("Directory listing must be a JSON array.");
  }

  return value
    .filter(
      (entry): entry is { name: string; type: string } =>
        typeof entry === "object" &&
        entry !== null &&
        entry.type === "file" &&
        typeof entry.name === "string" &&
        /\.json$/i.test(entry.name) &&
        entry.name.toLowerCase() !== INDEX_FILE,
    )
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Adds quizzes to a collection without overwriting existing ones.
 * A name that already exists gets the source file name appended, e.g. "Physik (more)".
 */
export function mergeQuizCollections(
  target: QuizCollection,
  incoming: QuizCollection,
  source: string,
): QuizCollection {
  const result = { ...target };
  const label = source.replace(/\.json$/i, "");

  for (const [name, quiz] of Object.entries(incoming)) {
    let key = name;
    for (let n = 1; Object.hasOwn(result, key); n++) {
      key = n === 1 ? `${name} (${label})` : `${name} (${label} ${n})`;
    }
    result[key] = quiz;
  }

  return result;
}

/**
 * Loads the listing at `indexUrl` (e.g. "./quizzes/index.json", nginx autoindex JSON format)
 * and then every quiz file in it, relative to the listing.
 * Broken files are skipped and reported; it only fails if no quiz could be loaded.
 */
export async function loadQuizDirectory(
  indexUrl: string,
  fetchFn: typeof fetch = fetch,
): Promise<QuizDirectory> {
  const baseUrl = indexUrl.slice(0, indexUrl.lastIndexOf("/") + 1);

  const response = await fetchFn(indexUrl);
  if (!response.ok) {
    throw new Error(`Quiz index request failed with status ${response.status}.`);
  }
  const files = parseDirectoryListing(await response.json());

  const results = await Promise.all(
    files.map(async (file) => {
      try {
        const fileResponse = await fetchFn(baseUrl + encodeURIComponent(file));
        if (!fileResponse.ok) {
          throw new Error(`Request failed with status ${fileResponse.status}.`);
        }
        return { file, games: parseUploadedQuiz(await fileResponse.json(), file) };
      } catch (error) {
        console.warn(`Could not load quiz file "${file}":`, error);
        return { file, games: null };
      }
    }),
  );

  let games: QuizCollection = {};
  const failedFiles: string[] = [];
  for (const result of results) {
    if (result.games) games = mergeQuizCollections(games, result.games, result.file);
    else failedFiles.push(result.file);
  }

  if (Object.keys(games).length === 0) {
    throw new Error("The quiz directory contains no valid quiz files.");
  }

  return { games, failedFiles };
}
