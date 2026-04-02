const timeDisplay = document.getElementById("timeDisplay");
const subStatus = document.getElementById("subStatus");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const presetRow = document.getElementById("presetRow");

const scheduler = window.Scheduler.createScheduler();

const timer = new window.TimerCore.CountdownTimer({ now: () => scheduler.timeNowMs() });
mountPresets();
timer.reset(getSelectedPresetMinutes() * 60_000);
const controller = window.PomodoroController.createPomodoroController({
  timer,
  formatMmSs: window.Format.formatMmSs,
});

function getSelectedPresetMinutes() {
  const checked = /** @type {HTMLInputElement | null} */ (
    document.querySelector('input[name="preset"]:checked')
  );
  return checked ? Number(checked.value) : window.Presets.DEFAULT_PRESET_MINUTES;
}

function mountPresets() {
  const { PRESET_MINUTES, DEFAULT_PRESET_MINUTES } = window.Presets;

  const safePresets = Array.isArray(PRESET_MINUTES) ? PRESET_MINUTES : [];
  presetRow.innerHTML = "";

  for (const minutes of safePresets) {
    const label = document.createElement("label");
    label.className = "preset";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "preset";
    input.value = String(minutes);
    input.checked = minutes === DEFAULT_PRESET_MINUTES;

    label.append(input);
    label.append(` ${minutes}`);
    presetRow.append(label);
  }
}

function setPresetsEnabled(enabled) {
  const inputs = presetRow.querySelectorAll('input[name="preset"]');
  for (const input of inputs) input.disabled = !enabled;
}

function setButtons() {
  const vm = controller.viewModel();
  startBtn.disabled = !vm.startEnabled;
  pauseBtn.disabled = !vm.pauseEnabled;
}

function render() {
  const vm = controller.viewModel();

  timeDisplay.classList.toggle("running", vm.isRunning && !vm.isDone);
  timeDisplay.classList.toggle("done", vm.isDone);

  timeDisplay.textContent = vm.displayText;
  subStatus.textContent = vm.subStatus;
  subStatus.setAttribute("aria-hidden", vm.subStatus ? "false" : "true");
}

function stopTick() {
  scheduler.stop();
}

function tick() {
  controller.tick();
  if (timer.isDone()) {
    stopTick();
  }
  setPresetsEnabled(controller.viewModel().presetsEnabled);
  setButtons();
  render();
}

function start() {
  controller.start();
  setPresetsEnabled(controller.viewModel().presetsEnabled);
  setButtons();
  render();

  stopTick();
  scheduler.startEvery(200, tick);
}

function pause() {
  if (!timer.isRunning()) return;
  stopTick();
  controller.pause();
  setPresetsEnabled(controller.viewModel().presetsEnabled);
  setButtons();
  render();
}

function reset() {
  stopTick();
  controller.resetToPresetMinutes(getSelectedPresetMinutes());
  setPresetsEnabled(controller.viewModel().presetsEnabled);
  setButtons();
  render();
}

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);

presetRow.addEventListener("change", () => {
  controller.setPresetMinutes(getSelectedPresetMinutes());
  render();
});

render();
