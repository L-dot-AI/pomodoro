/*
  PomodoroController: deep module for UI rules (no DOM).

  Browser: attaches `window.PomodoroController`.
  Node: `require("./pomodoro-controller.js")` returns `{ createPomodoroController }`.
*/

(function (global) {
  "use strict";

  /**
   * @typedef {{
   *  displayText: string,
   *  subStatus: string,
   *  isRunning: boolean,
   *  isDone: boolean,
   *  startEnabled: boolean,
   *  pauseEnabled: boolean,
   *  presetsEnabled: boolean,
   * }} ViewModel
   */

  /**
   * @param {{
   *   timer: {
   *     start: () => void,
   *     pause: () => void,
   *     reset: (durationMs: number) => void,
   *     setDuration: (durationMs: number) => void,
   *     remainingMs: () => number,
   *     isRunning: () => boolean,
   *     isDone: () => boolean,
   *   },
   *   formatMmSs: (ms: number) => string,
   * }} deps
   */
  function createPomodoroController(deps) {
    const { timer, formatMmSs } = deps;

    function viewModel() {
      const isRunning = timer.isRunning();
      const isDone = timer.isDone();

      /** @type {ViewModel} */
      const model = {
        displayText: isDone ? "Done" : formatMmSs(timer.remainingMs()),
        subStatus: isDone ? "Timer finished." : isRunning ? "Running..." : "",
        isRunning,
        isDone,
        startEnabled: !isRunning && !isDone,
        pauseEnabled: isRunning,
        presetsEnabled: !isRunning,
      };

      return model;
    }

    /**
     * @param {number} minutes
     */
    function setPresetMinutes(minutes) {
      if (timer.isRunning()) return;
      if (timer.isDone()) return;
      timer.setDuration(minutes * 60_000);
    }

    /**
     * @param {number} minutes
     */
    function resetToPresetMinutes(minutes) {
      timer.reset(minutes * 60_000);
    }

    function start() {
      if (timer.isRunning() || timer.isDone()) return;
      timer.start();
    }

    function pause() {
      if (!timer.isRunning()) return;
      timer.pause();
    }

    function tick() {
      timer.remainingMs(); // advances completion state at 0
    }

    return Object.freeze({
      viewModel,
      setPresetMinutes,
      resetToPresetMinutes,
      start,
      pause,
      tick,
    });
  }

  const api = { createPomodoroController };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.PomodoroController = api;
})(typeof window !== "undefined" ? window : globalThis);

