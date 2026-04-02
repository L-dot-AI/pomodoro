/*
  Format: shared presentation helpers.

  Browser: attaches `window.Format`.
  Node: `require("./format.js")` returns functions.
*/

(function (global) {
  "use strict";

  /**
   * @param {number} ms
   */
  function formatMmSs(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const clamped = Math.max(0, totalSeconds);
    const minutes = Math.floor(clamped / 60);
    const seconds = clamped % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  const api = { formatMmSs };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Format = api;
})(typeof window !== "undefined" ? window : globalThis);

