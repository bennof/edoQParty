// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Connect, Plugin } from "vite";
import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

const QUIZ_DIRECTORY = "quizzes";

/**
 * Serves `quizzes/index.json` as a directory listing in the format of nginx
 * `autoindex on; autoindex_format json;`, so `npm run dev` and `npm run preview`
 * behave like production. It is generated on every request, so new files show up at once.
 */
function quizDirectoryListing(): Plugin {
  function middleware(rootDir: () => string): Connect.NextHandleFunction {
    return (req, res, next) => {
      const path = (req.url ?? "").split("?")[0];
      if (path !== "/index.json") return next();

      const directory = join(rootDir(), QUIZ_DIRECTORY);
      try {
        const listing = readdirSync(directory, { withFileTypes: true })
          .filter((entry) => !entry.name.startsWith("."))
          .map((entry) => {
            const stats = statSync(join(directory, entry.name));
            const mtime = stats.mtime.toUTCString();
            return entry.isDirectory()
              ? { name: entry.name, type: "directory", mtime }
              : { name: entry.name, type: "file", mtime, size: stats.size };
          });
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(listing));
      } catch {
        res.statusCode = 404;
        res.end();
      }
    };
  }

  let publicDir = "";
  let outDir = "";
  return {
    name: "quiz-directory-listing",
    configResolved(config) {
      publicDir = config.publicDir;
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(`/${QUIZ_DIRECTORY}`, middleware(() => publicDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(`/${QUIZ_DIRECTORY}`, middleware(() => outDir));
    },
  };
}

export default defineConfig({
  plugins: [svelte(), quizDirectoryListing()],
  base: "./",
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
