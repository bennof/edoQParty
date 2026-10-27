<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import type { Question, TeamScore } from "../../lib/game/types";
  import { t } from "../../lib/i18n/locale";
  import { settings } from "../../lib/settings/settings";

  export let question: Question;
  export let teams: TeamScore[];
  export let awardPoints: (teamName: string, points: number) => void;

  let state: "closed" | "question" | "answer" | "done" = "closed";
  let timeUp = false;

  function showDialog(dialog: HTMLDialogElement): void {
    dialog.showModal();
  }

  function openTile(): void {
    if (state === "closed") state = "question";
    else if (state === "question") state = "answer";
  }

  function closeTile(): void {
    state = "done";
  }
</script>

<button
  type="button"
  class="tile"
  onclick={openTile}
  disabled={state !== "closed"}
>
  {#if state === "closed"}
    {question.value}
  {:else if state === "done"}
    <span class="tile-answer">{question.answer}</span>
  {/if}
</button>

{#if state === "question" || state === "answer"}
  <dialog
    use:showDialog
    aria-label={state === "question" ? question.question : question.answer}
    oncancel={closeTile}
  >
    <div class="dialog-content">
    <div class="dialog-value">{question.value}</div>
    {#if state === "question"}
      <div class="dialog-text">{question.question}</div>
    {:else}
      <div class="dialog-text answer">{question.answer}</div>
      {#if teams.length > 0}
        <div>
          {#each teams as team (team.name)}
            <button
              type="button"
              class="btn award"
              onclick={(event) => {
                event.stopPropagation();
                awardPoints(team.name, question.value);
                closeTile();
              }}
            >
              +{question.value} {$t("answerFor")} {team.name}
            </button>
          {/each}
        </div>
      {:else}
        <p class="hint">{$t("selectTeam")}</p>
      {/if}
    {/if}

    <button
      type="button"
      class="btn dialog-button"
      onclick={state === "question" ? openTile : closeTile}
    >
      {$t(state === "question" ? "clickForAnswer" : "clickToClose")}
    </button>
    </div>

    {#if state === "question" && $settings.timerEnabled}
      <div class="timer" class:time-up={timeUp}>
        {#if timeUp}
          <p class="timer-label" role="status">{$t("timeUp")}</p>
        {/if}
        <div class="timer-track" aria-hidden="true">
          <div
            class="timer-bar"
            style:animation-duration="{$settings.timerSeconds}s"
            onanimationend={() => (timeUp = true)}
          ></div>
        </div>
      </div>
    {/if}
  </dialog>
{/if}

<style>
  /* --cell, --cell-w and --cell-h come from the game board and follow the cell size. */
  .tile {
    position: relative;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    user-select: none;
    background: linear-gradient(180deg, var(--tile-1), var(--tile-2));
    border: 1px solid rgb(255 255 255 / 0.08);
    border-radius: var(--radius-sm);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.2),
      0 6px 16px rgb(0 0 0 / 0.35);
    color: var(--gold);
    text-align: center;
    text-shadow:
      0 2px 0 rgb(0 0 0 / 0.35),
      0 0 18px var(--gold-glow);
    font-size: clamp(
      0.7rem,
      min(calc(var(--cell-w, 6rem) * 0.3), calc(var(--cell-h, 6rem) * 0.5)),
      3.5rem
    );
    line-height: 1.1;
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    transition:
      transform 0.15s ease,
      box-shadow 0.15s ease,
      background 0.15s ease;
  }

  /* Hover: the tile lifts slightly and gets a gold frame. */
  .tile:hover:not(:disabled) {
    z-index: 1;
    transform: translateY(-2px) scale(1.03);
    background: linear-gradient(180deg, var(--tile-hover-1), var(--tile-hover-2));
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.25),
      0 0 0 2px var(--gold),
      0 10px 28px rgb(255 190 50 / 0.3);
  }

  /* Played tile: flat and quiet, shows the answer. */
  .tile:disabled {
    opacity: 1;
    background: var(--tile-done);
    border: 1px dashed var(--line);
    box-shadow: none;
    text-shadow: none;
  }

  .tile-answer {
    max-height: 100%;
    padding: 0.25em;
    overflow: hidden;
    font-size: clamp(0.55rem, calc(var(--cell, 6rem) * 0.12), 1.25rem);
    line-height: 1.2;
    font-weight: 500;
    letter-spacing: normal;
    color: rgb(255 226 143 / 0.75);
    overflow-wrap: anywhere;
    hyphens: auto;
  }

  dialog {
    position: fixed;
    inset: 0;
    margin: 0;
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    border: 0;
    /* Extra space at the bottom keeps content clear of the timer bar. */
    padding: 1.5rem 1.5rem 4rem;
    overflow-y: auto;
    background:
      radial-gradient(ellipse 70% 60% at 50% 40%, #2a42c0 0%, #13206a 50%, #060a1c 100%);
    color: var(--text);
  }

  .dialog-content {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    text-align: center;
    animation: pop-in 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2);
  }

  @keyframes pop-in {
    from {
      opacity: 0;
      transform: scale(0.92);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  /* Point value as a gold badge above the question. */
  .dialog-value {
    padding: 0.2em 0.9em;
    border: 2px solid var(--gold);
    border-radius: 999px;
    color: var(--gold);
    font-size: clamp(1rem, 0.75rem + 1.5vmin, 2rem);
    font-weight: 900;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.05em;
    box-shadow: 0 0 24px var(--gold-glow);
  }

  .dialog-text {
    max-width: 64rem;
    /* Grows with the screen, so questions stay readable on phones and projectors. */
    font-size: clamp(1.25rem, 0.75rem + 3.5vmin, 4.25rem);
    line-height: 1.25;
    font-weight: 700;
    text-shadow: 0 2px 12px rgb(0 0 0 / 0.4);
    overflow-wrap: anywhere;
    hyphens: auto;
  }

  .dialog-text.answer {
    color: var(--gold);
    text-shadow: 0 0 30px var(--gold-glow);
  }

  .award {
    margin: 1rem 0.4rem 0;
    padding: 0.6rem 1.25rem;
    border-radius: 999px;
    background: linear-gradient(180deg, var(--success-1), var(--success-2));
    font-weight: 700;
  }

  .hint {
    margin-top: 1rem;
    color: var(--text-muted);
  }

  /* Secondary action: glass button. */
  .dialog-button {
    border: 1px solid rgb(255 255 255 / 0.35);
    border-radius: 999px;
    background: rgb(255 255 255 / 0.08);
    box-shadow: none;
  }

  .dialog-button:hover {
    background: rgb(255 255 255 / 0.16);
  }

  /* Countdown: the bar shrinks from full width to zero, then turns red. */
  .timer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
  }

  .timer-label {
    padding: 0.3rem 1rem;
    text-align: center;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: white;
    background: var(--danger-2);
  }

  .timer-track {
    height: 0.9rem;
    background: rgb(255 255 255 / 0.08);
  }

  .timer-bar {
    height: 100%;
    background: linear-gradient(90deg, var(--gold-dark), var(--gold-light));
    box-shadow: 0 0 16px var(--gold-glow);
    transform-origin: left;
    animation-name: countdown;
    animation-timing-function: linear;
    animation-fill-mode: forwards;
  }

  .time-up .timer-track {
    background: var(--danger-1);
  }

  @keyframes countdown {
    from {
      transform: scaleX(1);
    }
    to {
      transform: scaleX(0);
    }
  }

  @media (min-width: 640px) {
    dialog {
      padding: 3rem 3rem 4.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .tile,
    .tile:hover:not(:disabled) {
      transition: none;
      transform: none;
    }

    .dialog-content {
      animation: none;
    }
  }
</style>
