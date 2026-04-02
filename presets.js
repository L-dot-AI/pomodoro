/*
  Presets: shared duration configuration.

  Browser: attaches `window.Presets`.
  Node: `require("./presets.js")` returns `{ PRESET_MINUTES, DEFAULT_PRESET_MINUTES }`.
*/

(function (global) {
  "use strict";

  const PRESET_MINUTES = Object.freeze([5, 15, 25, 45]);
  const DEFAULT_PRESET_MINUTES = 25;

  const api = { PRESET_MINUTES, DEFAULT_PRESET_MINUTES };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.Presets = api;
})(typeof window !== "undefined" ? window : globalThis);

