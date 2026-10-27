<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import { t } from "../../lib/i18n/locale";
  import type { TeamScore } from "../../lib/game/types";

  export let teams: TeamScore[];
  export let addTeam: (name: string) => void;
  export let startGame: () => void;

  let name = "";
  $: duplicate = teams.some((team) => team.name === name.trim());

  function submitTeam(): void {
    const teamName = name.trim();
    if (!teamName || duplicate) return;
    addTeam(teamName);
    name = "";
  }
</script>

<section class="screen">
  <div class="screen-content">
    <h2 class="screen-title">{$t("addTeamsTitle")}</h2>
    <p class="screen-text">{$t("addTeamsDescription")}</p>
    <form
      onsubmit={(event) => {
        event.preventDefault();
        submitTeam();
      }}
    >
      <label class="sr-only" for="team-name">{$t("teamName")}</label>
      <input
        id="team-name"
        bind:value={name}
        placeholder={$t("teamName")}
        class="input team-input"
      />
      <div class="actions">
        <button type="submit" disabled={!name.trim() || duplicate} class="btn btn-primary">
          {$t("addTeam")}
        </button>
        <button type="button" onclick={startGame} class="btn btn-success">
          {$t("startGame")}
        </button>
      </div>
    </form>
    {#if duplicate}
      <p class="alert" role="alert">{$t("duplicateTeam")}</p>
    {/if}
    {#if teams.length > 0}
      <ul class="teams">
        {#each teams as team (team.name)}
          <li>{team.name}</li>
        {/each}
      </ul>
    {/if}
  </div>
</section>

<style>
  form {
    margin-top: 1.25rem;
  }

  .team-input {
    width: 100%;
  }

  .actions {
    margin-top: 1rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  /* Added teams as chips. */
  .teams {
    margin: 1.25rem 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .teams li {
    padding: 0.3rem 0.85rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--surface-2);
    font-weight: 600;
  }
</style>
