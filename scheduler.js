/*
  Scheduler: time + interval abstraction for the UI loop.

  Browser: attaches `window.Scheduler`.
  Node: `require("./scheduler.js")` returns `{ createScheduler }`.
*/

(function (global) {
  "use strict";

  /**
   * @param {{
   *  now?: () => number,
   *  setInterval?: (fn: () => void, ms: number) => any,
   *  clearInterval?: (handle: any) => void,
   * }} [opts]
   */
  function createScheduler(opts) {
    const now = (opts && opts.now) || (() => Date.now());
    const setIntervalFn =
      (opts && opts.setInterval) ||
      ((fn, ms) => global.setInterval(fn, ms));
    const clearIntervalFn =
      (opts && opts.clearInterval) ||
      ((handle) => global.clearInterval(handle));

    /** @type {any | null} */
    let handle = null;

    function startEvery(ms, fn) {
      stop();
      handle = setIntervalFn(fn, ms);
    }

    function stop() {
      if (handle !== null) {
        clearIntervalFn(handle);
        handle = null;
      }
    }

    function timeNowMs() {
      return now();
    }

    return Object.freeze({ startEvery, stop, timeNowMs });
  }

  const api = { createScheduler };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Scheduler = api;
})(typeof window !== "undefined" ? window : globalThis);

