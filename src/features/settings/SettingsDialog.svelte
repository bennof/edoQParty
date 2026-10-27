<!-- SPDX-License-Identifier: MIT
     Copyright (c) 2026 Benjamin Benno Falkner -->

<script lang="ts">
  import { t } from "../../lib/i18n/locale";
  import {
    settings,
    TIMER_MAX_SECONDS,
    TIMER_MIN_SECONDS,
    updateSettings,
  } from "../../lib/settings/settings";

  export let close: () => void;

  function showModal(dialog: HTMLDialogElement): void {
    dialog.showModal();
  }

  function changeSeconds(input: HTMLInputElement): void {
    updateSettings({ timerSeconds: input.valueAsNumber });
    // Show the stored (rounded, clamped or previous) value.
    input.value = String($settings.timerSeconds);
  }
</script>

<dialog use:showModal class="modal" aria-labelledby="settings-title" oncancel={close}>
  <h2 id="settings-title" class="screen-title">{$t("settingsTitle")}</h2>

  <form
    onsubmit={(event) => {
      event.preventDefault();
      close();
    }}
  >
    <fieldset>
      <legend>{$t("timer")}</legend>
      <label class="check">
        <input
          type="checkbox"
          checked={$settings.timerEnabled}
          onchange={(event) => updateSettings({ timerEnabled: event.currentTarget.checked })}
        />
        {$t("timerEnabled")}
      </label>

      <label class="field" class:disabled={!$settings.timerEnabled}>
        <span>{$t("timerSeconds")}</span>
        <input
          type="number"
          class="input"
          inputmode="numeric"
          min={TIMER_MIN_SECONDS}
          max={TIMER_MAX_SECONDS}
          step="1"
          value={$settings.timerSeconds}
          disabled={!$settings.timerEnabled}
          onchange={(event) => changeSeconds(event.currentTarget)}
        />
      </label>
    </fieldset>

    <div class="modal-actions">
      <button type="submit" class="btn btn-primary">{$t("done")}</button>
    </div>
  </form>
</dialog>

<style>
  form {
    margin-top: 1.25rem;
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  legend {
    padding: 0;
    margin-bottom: 0.9rem;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .check {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    cursor: pointer;
  }

  .check input {
    width: 1.25rem;
    height: 1.25rem;
    accent-color: var(--gold);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .field.disabled {
    opacity: 0.5;
  }

  .field input {
    width: 8rem;
  }
</style>
