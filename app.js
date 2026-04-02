const timeDisplay = document.getElementById("timeDisplay");
const subStatus = document.getElementById("subStatus");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const presetRow = document.getElementById("presetRow");

/** @type {number | null} */
let tickHandle = null;
let isRunning = false;
let isDone = false;

let remainingMs = getSelectedPresetMinutes() * 60_000;
let endTimeMs = 0;

function getSelectedPresetMinutes() {
  const checked = /** @type {HTMLInputElement | null} */ (
    document.querySelector('input[name="preset"]:checked')
  );
  return checked ? Number(checked.value) : 25;
}

function setPresetsEnabled(enabled) {
  const inputs = presetRow.querySelectorAll('input[name="preset"]');
  for (const input of inputs) input.disabled = !enabled;
}

function setButtons() {
  startBtn.disabled = isRunning || isDone;
  pauseBtn.disabled = !isRunning;
}

function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000);
  const clamped = Math.max(0, totalSeconds);
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function render() {
  timeDisplay.classList.toggle("running", isRunning && !isDone);
  timeDisplay.classList.toggle("done", isDone);

  if (isDone) {
    timeDisplay.textContent = "Done";
    subStatus.textContent = "Timer finished.";
    subStatus.setAttribute("aria-hidden", "false");
    return;
  }

  timeDisplay.textContent = formatTime(remainingMs);

  if (isRunning) {
    subStatus.textContent = "Running...";
    subStatus.setAttribute("aria-hidden", "false");
  } else {
    subStatus.textContent = "";
    subStatus.setAttribute("aria-hidden", "true");
  }
}

function stopTick() {
  if (tickHandle !== null) {
    window.clearInterval(tickHandle);
    tickHandle = null;
  }
}

function tick() {
  const now = Date.now();
  remainingMs = Math.max(0, endTimeMs - now);

  if (remainingMs <= 0) {
    stopTick();
    isRunning = false;
    isDone = true;
    setPresetsEnabled(true);
    setButtons();
    render();
    return;
  }

  render();
}

function start() {
  if (isRunning || isDone) return;
  isRunning = true;
  endTimeMs = Date.now() + remainingMs;

  setPresetsEnabled(false);
  setButtons();
  render();

  stopTick();
  tickHandle = window.setInterval(tick, 200);
}

function pause() {
  if (!isRunning) return;
  stopTick();
  isRunning = false;
  remainingMs = Math.max(0, endTimeMs - Date.now());
  setPresetsEnabled(true);
  setButtons();
  render();
}

function reset() {
  stopTick();
  isRunning = false;
  isDone = false;
  remainingMs = getSelectedPresetMinutes() * 60_000;
  setPresetsEnabled(true);
  setButtons();
  render();
}

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);

presetRow.addEventListener("change", () => {
  if (isRunning) return;
  if (!isDone) {
    remainingMs = getSelectedPresetMinutes() * 60_000;
  }
  render();
});

render();
