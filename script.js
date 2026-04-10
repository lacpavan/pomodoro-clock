const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const sessionLabelEl = document.getElementById("sessionLabel");
const cycleLabelEl = document.getElementById("cycleLabel");
const statusTextEl = document.getElementById("statusText");
const startPauseBtn = document.getElementById("startPauseBtn");
const stopBtn = document.getElementById("stopBtn");
const resetBtn = document.getElementById("resetBtn");

const workInput = document.getElementById("workDuration");
const shortBreakInput = document.getElementById("shortBreakDuration");
const longBreakInput = document.getElementById("longBreakDuration");

const SESSION = {
  WORK: "work",
  SHORT_BREAK: "shortBreak",
  LONG_BREAK: "longBreak",
};

let timerId = null;
let isRunning = false;
let completedWorkSessions = 0;
let currentSession = SESSION.WORK;
let remainingSeconds = 25 * 60;

function getDurations() {
  return {
    work: clampInputMinutes(workInput, 25) * 60,
    shortBreak: clampInputMinutes(shortBreakInput, 5) * 60,
    longBreak: clampInputMinutes(longBreakInput, 10) * 60,
  };
}

function clampMinutes(value, fallback, min = 1, max = 60) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }

  return Math.min(max, Math.max(min, parsed));
}

function clampInputMinutes(input, fallback) {
  const min = Number.parseInt(input.min, 10) || 1;
  const max = Number.parseInt(input.max, 10) || 60;
  return clampMinutes(input.value, fallback, min, max);
}

function getSessionLength(sessionType) {
  const durations = getDurations();

  if (sessionType === SESSION.WORK) {
    return durations.work;
  }

  if (sessionType === SESSION.SHORT_BREAK) {
    return durations.shortBreak;
  }

  return durations.longBreak;
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return {
    mins: String(mins).padStart(2, "0"),
    secs: String(secs).padStart(2, "0"),
  };
}

function getSessionName(sessionType) {
  if (sessionType === SESSION.WORK) {
    return "Work Session";
  }

  if (sessionType === SESSION.SHORT_BREAK) {
    return "Short Break";
  }

  return "Long Break";
}

function getCycleNumber() {
  return (completedWorkSessions % 4) + 1;
}

function renderTimer() {
  const { mins, secs } = formatTime(remainingSeconds);
  minutesEl.textContent = mins;
  secondsEl.textContent = secs;
  sessionLabelEl.textContent = getSessionName(currentSession);

  if (currentSession === SESSION.WORK) {
    cycleLabelEl.textContent = `Cycle ${getCycleNumber()} of 4`;
  } else if (currentSession === SESSION.LONG_BREAK) {
    cycleLabelEl.textContent = "Recovery break after 4 focus sessions";
  } else {
    cycleLabelEl.textContent = `Break before cycle ${getCycleNumber()} of 4`;
  }
}

function updateControls() {
  startPauseBtn.textContent = isRunning ? "Pause" : "Start";
  const canEdit = !isRunning;
  workInput.disabled = !canEdit;
  shortBreakInput.disabled = !canEdit;
  longBreakInput.disabled = !canEdit;
}

function updateStatus(message) {
  statusTextEl.textContent = message;
}

function playAlert() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  const audioContext = new AudioContextClass();
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
  gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.18, audioContext.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.45);

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.45);
  oscillator.onended = () => audioContext.close();
}

function switchSession() {
  if (currentSession === SESSION.WORK) {
    completedWorkSessions += 1;
    currentSession = completedWorkSessions % 4 === 0 ? SESSION.LONG_BREAK : SESSION.SHORT_BREAK;
  } else {
    currentSession = SESSION.WORK;
  }

  remainingSeconds = getSessionLength(currentSession);
  renderTimer();

  const sessionName = getSessionName(currentSession);
  updateStatus(`${sessionName} started automatically.`);
}

function tick() {
  if (remainingSeconds > 0) {
    remainingSeconds -= 1;
    renderTimer();
    return;
  }

  playAlert();
  switchSession();
}

function startTimer() {
  if (isRunning) {
    return;
  }

  isRunning = true;
  updateControls();
  updateStatus(`${getSessionName(currentSession)} is in progress.`);
  timerId = window.setInterval(tick, 1000);
}

function pauseTimer() {
  if (!isRunning) {
    return;
  }

  isRunning = false;
  window.clearInterval(timerId);
  timerId = null;
  updateControls();
  updateStatus(`${getSessionName(currentSession)} paused.`);
}

function stopTimer() {
  pauseTimer();
  remainingSeconds = getSessionLength(currentSession);
  renderTimer();
  updateStatus(`${getSessionName(currentSession)} stopped and restarted.`);
}

function resetTimer() {
  pauseTimer();
  completedWorkSessions = 0;
  currentSession = SESSION.WORK;
  remainingSeconds = getSessionLength(SESSION.WORK);
  renderTimer();
  updateStatus("Timer reset to the first work session.");
}

function applyInputChanges() {
  if (isRunning) {
    return;
  }

  if (currentSession === SESSION.WORK) {
    remainingSeconds = getSessionLength(SESSION.WORK);
  } else if (currentSession === SESSION.SHORT_BREAK) {
    remainingSeconds = getSessionLength(SESSION.SHORT_BREAK);
  } else {
    remainingSeconds = getSessionLength(SESSION.LONG_BREAK);
  }

  renderTimer();
}

startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

stopBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", resetTimer);

[workInput, shortBreakInput, longBreakInput].forEach((input) => {
  input.addEventListener("input", applyInputChanges);
  input.addEventListener("blur", () => {
    input.value = String(clampInputMinutes(input, Number.parseInt(input.defaultValue, 10)));
    applyInputChanges();
  });
});

renderTimer();
updateControls();
