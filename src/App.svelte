<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import { onMount } from "svelte";
  import GameBoard from "./features/game/GameBoard.svelte";
  import GamePicker from "./features/game/GamePicker.svelte";
  import Scoreboard from "./features/game/Scoreboard.svelte";
  import TeamSetup from "./features/game/TeamSetup.svelte";
  import SettingsDialog from "./features/settings/SettingsDialog.svelte";
  import { GameLogic } from "./lib/game/logic";
  import { INDEX_FILE, loadQuizDirectory } from "./lib/game/quiz-directory";
  import type { Quiz, QuizCollection, TeamScore } from "./lib/game/types";
  import { locale, setLocale, t } from "./lib/i18n/locale";
  import { LEGAL_FILE, loadLegalFile, parseLegalLinks } from "./lib/legal/legal-links";
  import type { Locale } from "./lib/i18n/messages";
  import logo from "./assets/logo.png";

  type Screen = "select" | "teams" | "play" | "score";

  let screen: Screen = "select";
  let gameName = "";
  let games: QuizCollection = {};
  let selectedQuiz: Quiz | null = null;
  let teams: TeamScore[] = [];
  let loading = true;
  let loadError = false;
  let failedFiles: string[] = [];
  let confirmingEnd = false;
  let settingsOpen = false;
  let legalFile: unknown = null;

  const logic = new GameLogic(() => {
    teams = [...logic.teams];
  });

  async function loadGames(): Promise<void> {
    loading = true;
    loadError = false;
    try {
      ({ games, failedFiles } = await loadQuizDirectory(`${import.meta.env.BASE_URL}quizzes/${INDEX_FILE}`));
    } catch (error) {
      console.error("Could not load quiz data:", error);
      loadError = true;
    } finally {
      loading = false;
    }
  }

  function chooseGame(name: string, quiz: Quiz): void {
    gameName = name;
    selectedQuiz = quiz;
    screen = "teams";
  }

  function endGame(): void {
    confirmingEnd = false;
    if (screen === "play") screen = "score";
  }

  function showModal(dialog: HTMLDialogElement): void {
    dialog.showModal();
  }

  function finishGame(): void {
    logic.resetTeams();
    gameName = "";
    selectedQuiz = null;
    screen = "select";
  }

  function changeLocale(nextLocale: Locale): void {
    setLocale(nextLocale);
  }

  $: document.documentElement.lang = $locale;
  $: legalLinks = parseLegalLinks(legalFile, $locale);

  onMount(() => {
    void loadLegalFile(`${import.meta.env.BASE_URL}${LEGAL_FILE}`).then((content) => (legalFile = content));
    void loadGames();
  });
</script>

<svelte:head>
  <title>{gameName ? `${$t("appName")} – ${gameName}` : $t("appName")}</title>
</svelte:head>

<div class="layout">
  <header class="bar">
    <h1>
      <img class="logo" src={logo} alt="" width="36" height="36" />
      <span class="brand"><span class="brand-edo">edo</span><span class="brand-qparty">QParty</span></span>
      {#if gameName}<span class="game-name">{gameName}</span>{/if}
    </h1>
    <div class="header-actions">
      <div class="language" role="group" aria-label={$t("language")}>
        <button
          type="button"
          aria-pressed={$locale === "de"}
          onclick={() => changeLocale("de")}
        >DE</button>
        <button
          type="button"
          aria-pressed={$locale === "en"}
          onclick={() => changeLocale("en")}
        >EN</button>
      </div>
      <button
        type="button"
        class="icon-button"
        aria-label={$t("settings")}
        title={$t("settings")}
        onclick={() => (settingsOpen = true)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
      {#if screen === "play"}
        <button type="button" class="btn btn-danger end-game" onclick={() => (confirmingEnd = true)}>
          {$t("endGame")}
        </button>
      {/if}
    </div>
  </header>

  <main>
    {#if loading}
      <div class="status" role="status">
        <span>{$t("loading")}</span>
      </div>
    {:else if loadError}
      <section class="load-error">
        <div>
          <h2 class="screen-title">{$t("loadErrorTitle")}</h2>
          <p class="screen-text">{$t("loadErrorDescription")}</p>
          <button type="button" onclick={() => void loadGames()} class="btn retry">
            {$t("retry")}
          </button>
        </div>
      </section>
    {:else if screen === "select"}
      <GamePicker {games} {failedFiles} selectGame={chooseGame} addGames={(nextGames) => (games = nextGames)} />
    {:else if screen === "teams"}
      <TeamSetup
        {teams}
        addTeam={(name) => logic.addTeam(name)}
        startGame={() => (screen = "play")}
      />
    {:else if screen === "play" && selectedQuiz}
      <GameBoard
        categories={selectedQuiz.categories}
        {teams}
        awardPoints={(teamName, points) => logic.addPointsToTeam(teamName, points)}
      />
    {:else if screen === "score"}
      <Scoreboard teams={logic.finalScores()} close={finishGame} />
    {/if}
  </main>

  {#if confirmingEnd}
    <dialog
      use:showModal
      class="modal"
      aria-labelledby="confirm-end-title"
      aria-describedby="confirm-end-text"
      oncancel={() => (confirmingEnd = false)}
    >
      <h2 id="confirm-end-title" class="screen-title">{$t("endGameConfirmTitle")}</h2>
      <p id="confirm-end-text" class="screen-text">{$t("endGameConfirmText")}</p>
      <div class="modal-actions">
        <button type="button" class="btn btn-secondary" onclick={() => (confirmingEnd = false)}>
          {$t("cancel")}
        </button>
        <button type="button" class="btn btn-danger" onclick={endGame}>
          {$t("endGame")}
        </button>
      </div>
    </dialog>
  {/if}

  {#if settingsOpen}
    <SettingsDialog close={() => (settingsOpen = false)} />
  {/if}

  <footer class="bar">
    {#each teams as team (team.name)}
      <span class="score">
        <span class="score-name">{team.name}</span>
        <span class="score-value">{team.score}</span>
      </span>
    {/each}
    {#if legalLinks.imprint || legalLinks.privacy}
      <nav class="legal" aria-label={$t("legalLinks")}>
        {#if legalLinks.imprint}
          <a href={legalLinks.imprint} target="_blank" rel="noopener noreferrer">{$t("imprint")}</a>
        {/if}
        {#if legalLinks.privacy}
          <a href={legalLinks.privacy} target="_blank" rel="noopener noreferrer">{$t("privacy")}</a>
        {/if}
      </nav>
    {/if}
  </footer>
</div>

<style>
  .layout {
    width: 100%;
    height: 100%;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    /* Never wider than the screen, even if the header content is wide. */
    grid-template-columns: minmax(0, 1fr);
    overflow: hidden;
  }

  .bar {
    padding: 0.5rem 1rem;
    background: rgb(8 12 32 / 0.7);
    backdrop-filter: blur(8px);
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    border-bottom: 1px solid var(--line);
  }

  h1 {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.6rem;
    overflow: hidden;
    white-space: nowrap;
    font-size: 1.25rem;
    line-height: 1.75rem;
  }

  .logo {
    flex-shrink: 0;
    width: 2.25rem;
    height: 2.25rem;
  }

  /* Wordmark: "edo" white, "QParty" gold. */
  .brand {
    flex-shrink: 0;
    font-family: var(--font-brand);
    font-size: 1.4rem;
    font-weight: 800;
    letter-spacing: -0.01em;
  }

  .brand-edo,
  .brand-qparty {
    background-clip: text;
    -webkit-background-clip: text;
    color: transparent;
  }

  .brand-edo {
    background-image: linear-gradient(180deg, #ffffff, #c9d3f5);
  }

  .brand-qparty {
    background-image: linear-gradient(180deg, var(--gold-light), var(--gold-dark));
  }

  .game-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-muted);
  }

  .header-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  /* Language: small segmented control, the active language in gold. */
  .language {
    display: flex;
    padding: 2px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: rgb(255 255 255 / 0.04);
  }

  .language button {
    padding: 0.15rem 0.6rem;
    border-radius: 999px;
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-muted);
    transition: background 0.15s, color 0.15s;
  }

  .language button:hover {
    color: var(--text);
  }

  .language button[aria-pressed="true"] {
    background: var(--gold);
    color: var(--bg);
  }

  .end-game {
    padding: 0.3rem 0.8rem;
    font-size: 0.9rem;
  }

  .icon-button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 999px;
    color: var(--text-muted);
    transition: background 0.15s, color 0.15s, transform 0.3s;
  }

  .icon-button:hover {
    background: rgb(255 255 255 / 0.08);
    color: var(--gold);
    transform: rotate(45deg);
  }

  main {
    overflow: auto;
    padding: 1rem;
  }

  @media (max-width: 640px), (max-height: 500px) {
    main {
      padding: 0.5rem;
    }

    .game-name {
      display: none;
    }
  }

  .status,
  .load-error {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .status {
    color: var(--text-muted);
  }

  .load-error > div {
    max-width: 32rem;
    padding: 2rem;
    border: 1px solid rgb(239 75 78 / 0.5);
    border-radius: var(--radius);
    background: rgb(196 38 42 / 0.15);
    box-shadow: var(--shadow);
  }

  .retry {
    margin-top: 1.25rem;
    background: white;
    color: var(--danger-2);
  }

  /* Team scores: name in muted text, points in gold. */
  footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem 1.75rem;
    border-top: 1px solid var(--line);
    font-size: 0.9rem;
  }

  .score {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
  }

  .legal {
    flex-basis: 100%;
    display: flex;
    justify-content: center;
    gap: 1.25rem;
    font-size: 0.8rem;
  }

  .legal a {
    color: var(--text-muted);
    text-decoration: none;
  }

  .legal a:hover,
  .legal a:focus-visible {
    color: var(--gold);
    text-decoration: underline;
  }

  .score-name {
    color: var(--text-muted);
  }

  .score-value {
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    color: var(--gold);
  }

  @media (prefers-reduced-motion: reduce) {
    .icon-button:hover {
      transform: none;
    }
  }
</style>
