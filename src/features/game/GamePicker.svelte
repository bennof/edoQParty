<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import { t } from "../../lib/i18n/locale";
  import { parseUploadedQuiz } from "../../lib/game/quiz-data";
  import { mergeQuizCollections } from "../../lib/game/quiz-directory";
  import type { Quiz, QuizCollection } from "../../lib/game/types";

  export let games: QuizCollection;
  export let failedFiles: string[] = [];
  export let selectGame: (name: string, quiz: Quiz) => void;
  export let addGames: (games: QuizCollection) => void;

  let fileInput: HTMLInputElement;
  let importError = false;

  async function importFile(file: File): Promise<void> {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const uploadedGames = parseUploadedQuiz(parsed, file.name);
      addGames(mergeQuizCollections(games, uploadedGames, file.name));
      importError = false;
    } catch (error) {
      console.error("Could not import quiz file:", error);
      importError = true;
    }
  }
</script>

<section class="screen">
  <div class="screen-content">
    <h2 class="screen-title">{$t("gameSelectionTitle")}</h2>
    <p class="screen-text">{$t("gameSelectionDescription")}</p>
    <div class="game-list">
      {#each Object.entries(games) as [name, quiz] (name)}
        <button
          type="button"
          onclick={() => selectGame(name, quiz)}
          class="game"
        >
          {name}
        </button>
      {/each}
    </div>
    {#if failedFiles.length > 0}
      <p class="alert" role="alert">{$t("skippedFiles")} {failedFiles.join(", ")}</p>
    {/if}
    <div class="import">
      <input
        bind:this={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        aria-label={$t("loadGame")}
        onchange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) void importFile(file);
          event.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        onclick={() => fileInput.click()}
        class="btn btn-secondary import-button"
      >
        {$t("loadGame")}
      </button>
      {#if importError}
        <p class="alert" role="alert">{$t("invalidQuiz")}</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .game-list {
    margin-top: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-height: 24rem;
    overflow-y: auto;
    padding: 2px;
  }

  /* Game entry: quiet card, gold edge and arrow on hover. */
  .game {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.7rem 1rem;
    text-align: left;
    font-weight: 600;
    background: var(--surface-2);
    border: 1px solid var(--line);
    border-left: 3px solid transparent;
    border-radius: var(--radius-sm);
    transition: border-color 0.15s, background 0.15s, transform 0.15s;
  }

  .game::after {
    content: "›";
    font-size: 1.4rem;
    line-height: 1;
    color: var(--gold);
    opacity: 0;
    transition: opacity 0.15s, transform 0.15s;
  }

  .game:hover {
    background: #1c2861;
    border-left-color: var(--gold);
    transform: translateX(2px);
  }

  .game:hover::after {
    opacity: 1;
    transform: translateX(2px);
  }

  .import {
    margin-top: 1.5rem;
  }

  .import-button {
    width: 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .game,
    .game:hover,
    .game:hover::after {
      transition: none;
      transform: none;
    }
  }
</style>
