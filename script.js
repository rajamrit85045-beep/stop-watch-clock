const timeText = document.getElementById("timeText");
const dateText = document.getElementById("dateText");
const hourHand = document.getElementById("hourHand");
const minuteHand = document.getElementById("minuteHand");
const secondHand = document.getElementById("secondHand");

const stopwatchDisplay = document.getElementById("stopwatchDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const clearLapsBtn = document.getElementById("clearLapsBtn");
const lapList = document.getElementById("lapList");
const emptyState = document.getElementById("emptyState");
const timerStatus = document.getElementById("timerStatus");

let elapsedBeforeRun = 0;
let startedAt = 0;
let stopwatchFrame = 0;
let running = false;
let laps = [];

function pad(value, length = 2) {
  return String(value).padStart(length, "0");
}

function updateClock() {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  const milliseconds = now.getMilliseconds();

  timeText.textContent = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  dateText.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(now);

  const secondDegrees = (seconds + milliseconds / 1000) * 6;
  const minuteDegrees = (minutes + seconds / 60) * 6;
  const hourDegrees = ((hours % 12) + minutes / 60) * 30;

  secondHand.style.transform = `translateX(-50%) rotate(${secondDegrees}deg)`;
  minuteHand.style.transform = `translateX(-50%) rotate(${minuteDegrees}deg)`;
  hourHand.style.transform = `translateX(-50%) rotate(${hourDegrees}deg)`;
}

function getElapsed() {
  if (!running) {
    return elapsedBeforeRun;
  }

  return elapsedBeforeRun + performance.now() - startedAt;
}

function formatElapsed(milliseconds) {
  const totalCentiseconds = Math.floor(milliseconds / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
}

function renderStopwatch() {
  stopwatchDisplay.textContent = formatElapsed(getElapsed());
}

function tickStopwatch() {
  renderStopwatch();
  stopwatchFrame = requestAnimationFrame(tickStopwatch);
}

function setRunningState(nextRunning) {
  running = nextRunning;
  startPauseBtn.textContent = running ? "Pause" : "Start";
  startPauseBtn.classList.toggle("is-running", running);
  timerStatus.textContent = running ? "Running" : elapsedBeforeRun > 0 ? "Paused" : "Ready";
}

function startStopwatch() {
  startedAt = performance.now();
  setRunningState(true);
  stopwatchFrame = requestAnimationFrame(tickStopwatch);
}

function pauseStopwatch() {
  elapsedBeforeRun = getElapsed();
  cancelAnimationFrame(stopwatchFrame);
  setRunningState(false);
  renderStopwatch();
}

function resetStopwatch() {
  cancelAnimationFrame(stopwatchFrame);
  elapsedBeforeRun = 0;
  startedAt = 0;
  setRunningState(false);
  renderStopwatch();
}

function renderLaps() {
  lapList.innerHTML = "";
  emptyState.style.display = laps.length ? "none" : "block";

  laps.forEach((lap, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    const value = document.createElement("strong");

    label.textContent = `Lap ${laps.length - index}`;
    value.textContent = formatElapsed(lap);
    item.append(label, value);
    lapList.appendChild(item);
  });
}

startPauseBtn.addEventListener("click", () => {
  if (running) {
    pauseStopwatch();
  } else {
    startStopwatch();
  }
});

lapBtn.addEventListener("click", () => {
  const elapsed = getElapsed();

  if (elapsed <= 0) {
    return;
  }

  laps.unshift(elapsed);
  renderLaps();
});

resetBtn.addEventListener("click", resetStopwatch);

clearLapsBtn.addEventListener("click", () => {
  laps = [];
  renderLaps();
});

updateClock();
renderStopwatch();
renderLaps();
setInterval(updateClock, 100);
