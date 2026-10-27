<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import type { Category, TeamScore } from "../../lib/game/types";
  import QuestionTile from "./QuestionTile.svelte";

  export let categories: Category[];
  export let teams: TeamScore[];
  export let awardPoints: (teamName: string, points: number) => void;

  // One title row plus the longest category.
  $: rows = Math.max(...categories.map((category) => category.questions.length)) + 1;
</script>

<!--
  The board always fills the available space without scrolling.
  Font sizes follow the cell size (--cell), so the board scales from phones to projectors.
-->
<div class="board-frame">
  <div class="board" style:--cols={categories.length} style:--rows={rows}>
    {#each categories as category, categoryIndex (`${category.title}-${categoryIndex}`)}
      <section class="column">
        <h2>{category.title}</h2>
        {#each category.questions as question, questionIndex (`${question.value}-${questionIndex}`)}
          <QuestionTile {question} {teams} {awardPoints} />
        {/each}
      </section>
    {/each}
  </div>
</div>

<style>
  .board-frame {
    width: 100%;
    height: 100%;
    container-type: size;
  }

  .board {
    /* Approximate size of one cell, used by titles and tiles to scale their text. */
    --cell-w: calc(100cqw / var(--cols));
    --cell-h: calc(100cqh / var(--rows));
    --cell: min(var(--cell-w), var(--cell-h));
    display: grid;
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
    gap: clamp(2px, 1cqmin, 0.75rem);
    width: 100%;
    height: 100%;
  }

  /* Each category spans all rows; subgrid keeps rows aligned across columns. */
  .column {
    display: grid;
    grid-row: 1 / -1;
    grid-template-rows: subgrid;
    min-width: 0;
  }

  /* Category title: dark plate with a gold edge. */
  h2 {
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    padding: 0.3em;
    background: linear-gradient(180deg, var(--header-1), var(--header-2));
    border: 1px solid var(--line);
    border-bottom: 3px solid var(--gold);
    border-radius: var(--radius-sm);
    box-shadow: 0 6px 16px rgb(0 0 0 / 0.35);
    font-size: clamp(0.6rem, calc(var(--cell) * 0.15), 1.9rem);
    line-height: 1.15;
    font-weight: 800;
    letter-spacing: 0.03em;
    text-transform: uppercase;
    text-align: center;
    overflow-wrap: anywhere;
    hyphens: auto;
  }
</style>
