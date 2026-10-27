<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import { t } from "../../lib/i18n/locale";
  import type { TeamScore } from "../../lib/game/types";

  export let teams: TeamScore[];
  export let close: () => void;

  // Teams with the same score share a rank (1, 1, 3, ...).
  $: ranks = teams.map((team) => teams.findIndex((other) => other.score === team.score) + 1);
</script>

<div class="screen">
  <section class="screen-content">
    <h2 class="screen-title">{$t("scoresTitle")}</h2>
    <table>
      <thead>
        <tr>
          <th class="rank">#</th>
          <th>{$t("team")}</th>
          <th>{$t("points")}</th>
        </tr>
      </thead>
      <tbody>
        {#each teams as team, index (team.name)}
          <tr class:winner={ranks[index] === 1}>
            <td class="rank">{ranks[index]}</td>
            <td>{team.name}</td>
            <td class="points">{team.score}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <button type="button" class="btn btn-primary close" onclick={close}>
      {$t("backToSelection")}
    </button>
  </section>
</div>

<style>
  table {
    width: 100%;
    margin-top: 1.25rem;
    border-collapse: collapse;
  }

  th {
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid var(--line);
    text-align: left;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  td {
    padding: 0.65rem 0.75rem;
    border-bottom: 1px solid var(--line);
  }

  .rank {
    width: 3rem;
    text-align: center;
    color: var(--text-muted);
  }

  .points {
    text-align: right;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  th:last-child {
    text-align: right;
  }

  /* Winner row(s): gold and a little larger. */
  .winner {
    background: linear-gradient(90deg, rgb(255 201 64 / 0.22), rgb(255 201 64 / 0.04) 70%);
  }

  .winner td {
    font-size: 1.2rem;
    font-weight: 800;
    color: var(--gold);
    text-shadow: 0 0 16px var(--gold-glow);
  }

  .winner .rank {
    color: var(--gold);
    box-shadow: inset 3px 0 0 var(--gold);
  }

  .close {
    margin-top: 1.75rem;
  }
</style>
