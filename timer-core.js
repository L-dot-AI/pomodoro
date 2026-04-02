/*
  TimerCore: dependency-free countdown engine.

  Browser: attaches `window.TimerCore`.
  Node: `require("./timer-core.js")` returns `{ CountdownTimer }`.
*/

(function (global) {
  "use strict";

  class CountdownTimer {
    /**
     * @param {{ now?: () => number }} [opts]
     */
    constructor(opts) {
      this._now = (opts && opts.now) || (() => Date.now());
      this._isRunning = false;
      this._endTimeMs = 0;
      this._remainingMs = 0;
      this._isDone = false;
    }

    /**
     * @param {number} durationMs
     */
    setDuration(durationMs) {
      const ms = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
      this._remainingMs = ms;
      this._isDone = ms === 0;
      if (this._isRunning) {
        this._endTimeMs = this._now() + this._remainingMs;
      }
    }

    start() {
      if (this._isRunning || this._isDone) return;
      this._isRunning = true;
      this._endTimeMs = this._now() + this._remainingMs;
    }

    pause() {
      if (!this._isRunning) return;
      this._remainingMs = this.remainingMs();
      this._isRunning = false;
    }

    reset(durationMs) {
      this._isRunning = false;
      this._isDone = false;
      this._endTimeMs = 0;
      this.setDuration(durationMs);
    }

    isRunning() {
      return this._isRunning;
    }

    isDone() {
      return this._isDone;
    }

    remainingMs() {
      if (!this._isRunning) return this._remainingMs;
      const ms = Math.max(0, this._endTimeMs - this._now());
      if (ms === 0) {
        this._remainingMs = 0;
        this._isRunning = false;
        this._isDone = true;
      }
      return ms;
    }
  }

  const api = { CountdownTimer };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.TimerCore = api;
})(typeof window !== "undefined" ? window : globalThis);

