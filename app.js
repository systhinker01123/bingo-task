const defaultTasks = [
  "Gemini Challenge-Me",
  "Ask a question & watch the video",
  "Read book aloud",
  "Learning Chinese word",
  "Pending plan 1",
  "Pending plan 2",
  "Pending plan 3",
  "Pending plan 4",
  "Pending plan 5"
];

const storageKey = "bingoTaskState";
const historyDays = 7;

const board = document.querySelector("#board");
const taskInput = document.querySelector("#taskInput");
const doneCount = document.querySelector("#doneCount");
const bingoCount = document.querySelector("#bingoCount");
const starCount = document.querySelector("#starCount");
const celebration = document.querySelector("#celebration");
const boardSize = document.querySelector("#boardSize");
const historyChart = document.querySelector("#historyChart");
const taskTotal = document.querySelector("#taskTotal");
const todayBingos = document.querySelector("#todayBingos");
const saveStatus = document.querySelector("#saveStatus");

let startupStatus = "Saved for today";
let state = loadState();
let previousBingoCount = 0;

function loadState() {
  const today = getTodayKey();
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      const size = normalizeSize(parsed.size);
      const isNewDay = parsed.lastPlayedDate && parsed.lastPlayedDate !== today;
      if (isNewDay) {
        startupStatus = "New day started. Tasks and history stayed saved.";
      }
      return {
        size,
        tasks: normalizeTasks(parsed.tasks, size),
        done: isNewDay ? [] : normalizeDone(parsed.done, size),
        history: parsed.history && typeof parsed.history === "object" ? parsed.history : {},
        lastPlayedDate: today
      };
    } catch {
      localStorage.removeItem(storageKey);
    }
  }

  return {
    size: 3,
    tasks: normalizeTasks(defaultTasks, 3),
    done: [],
    history: {},
    lastPlayedDate: today
  };
}

function normalizeSize(size) {
  const parsedSize = Number(size);
  return [2, 3, 4, 5].includes(parsedSize) ? parsedSize : 3;
}

function getTileCount(size = state.size) {
  return size * size;
}

function normalizeTasks(tasks, size = state.size) {
  const cleanTasks = Array.isArray(tasks)
    ? tasks.map((task) => String(task).trim()).filter(Boolean)
    : [];
  return [...cleanTasks, ...defaultTasks].slice(0, getTileCount(size));
}

function normalizeDone(done, size = state.size) {
  return Array.isArray(done) ? done.slice(0, getTileCount(size)).map(Boolean) : [];
}

function saveState() {
  state.lastPlayedDate = getTodayKey();
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function updateSaveStatus(message) {
  saveStatus.textContent = message;
}

function getLines(size = state.size) {
  const lines = [];

  for (let row = 0; row < size; row += 1) {
    lines.push(Array.from({ length: size }, (_, column) => row * size + column));
  }

  for (let column = 0; column < size; column += 1) {
    lines.push(Array.from({ length: size }, (_, row) => row * size + column));
  }

  lines.push(Array.from({ length: size }, (_, index) => index * size + index));
  lines.push(Array.from({ length: size }, (_, index) => index * size + (size - 1 - index)));

  return lines;
}

function renderBoard() {
  board.innerHTML = "";
  board.style.setProperty("--board-size", state.size);
  board.dataset.size = String(state.size);
  boardSize.value = String(state.size);

  const bingoIndexes = getBingoIndexes();

  state.tasks.forEach((task, index) => {
    const tile = document.createElement("button");
    tile.className = "tile";
    tile.type = "button";
    tile.setAttribute("aria-pressed", String(Boolean(state.done[index])));
    tile.setAttribute("aria-label", `Task ${index + 1}, ${task}: ${state.done[index] ? "done" : "not done"}`);

    if (state.done[index]) tile.classList.add("done");
    if (bingoIndexes.has(index)) tile.classList.add("bingo");

    const number = document.createElement("span");
    number.className = "tile-number";
    number.textContent = index + 1;

    const label = document.createElement("span");
    label.className = "tile-text";
    label.textContent = task;

    tile.append(number, label);
    tile.addEventListener("click", () => toggleTask(index));
    board.append(tile);
  });

  updateScore();
  updateTaskTotal();
}

function renderEditor() {
  taskInput.value = state.tasks.join("\n");
}

function updateTaskTotal() {
  taskTotal.textContent = state.tasks.length;
}

function toggleTask(index) {
  state.done[index] = !state.done[index];
  const nextBingoCount = getBingoCount();

  if (nextBingoCount > previousBingoCount) {
    addBingosToToday(nextBingoCount - previousBingoCount);
  }

  saveState();
  renderBoard();
  renderHistory();
  updateSaveStatus("Saved for today");

  if (nextBingoCount > previousBingoCount) {
    showCelebration();
  }

  previousBingoCount = nextBingoCount;
}

function getBingoCount() {
  return getLines().filter((line) => line.every((index) => state.done[index])).length;
}

function getBingoIndexes() {
  const indexes = new Set();
  getLines().forEach((line) => {
    if (line.every((index) => state.done[index])) {
      line.forEach((index) => indexes.add(index));
    }
  });
  return indexes;
}

function updateScore() {
  const completed = state.done.filter(Boolean).length;
  const bingos = getBingoCount();

  doneCount.textContent = completed;
  bingoCount.textContent = bingos;
  starCount.textContent = completed + bingos * 5;
}

function getTodayKey() {
  return new Date().toLocaleDateString("en-CA");
}

function addBingosToToday(count) {
  const today = getTodayKey();
  state.history[today] = (Number(state.history[today]) || 0) + count;
}

function resetTodayHistory() {
  state.history[getTodayKey()] = 0;
}

function getRecentDays() {
  const days = [];
  const now = new Date();

  for (let offset = historyDays - 1; offset >= 0; offset -= 1) {
    const day = new Date(now);
    day.setDate(now.getDate() - offset);
    days.push(day);
  }

  return days;
}

function renderHistory() {
  const days = getRecentDays();
  const values = days.map((day) => Number(state.history[day.toLocaleDateString("en-CA")]) || 0);
  const maxValue = Math.max(1, ...values);

  todayBingos.textContent = values[values.length - 1];
  historyChart.innerHTML = "";

  days.forEach((day, index) => {
    const value = values[index];
    const bar = document.createElement("div");
    bar.className = "bar-wrap";
    bar.setAttribute("aria-label", `${day.toLocaleDateString(undefined, { weekday: "short" })}: ${value} bingos`);

    const fill = document.createElement("span");
    fill.className = "bar";
    fill.style.height = value === 0 ? "0%" : `${Math.max(8, (value / maxValue) * 100)}%`;

    const count = document.createElement("span");
    count.className = "bar-count";
    count.textContent = value;

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = day.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 3);

    bar.append(count, fill, label);
    historyChart.append(bar);
  });
}

function showCelebration() {
  celebration.classList.add("show");
  celebration.setAttribute("aria-hidden", "false");
}

function hideCelebration() {
  celebration.classList.remove("show");
  celebration.setAttribute("aria-hidden", "true");
}

function saveTasksFromEditor() {
  state.tasks = normalizeTasks(taskInput.value.split("\n"));
  state.done = normalizeDone(state.done);
  saveState();
  renderBoard();
  renderEditor();
  updateSaveStatus("Tasks saved");
  previousBingoCount = getBingoCount();
}

function shuffleTasks() {
  const paired = state.tasks.map((task, index) => ({ task, done: Boolean(state.done[index]) }));

  for (let index = paired.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [paired[index], paired[randomIndex]] = [paired[randomIndex], paired[index]];
  }

  state.tasks = paired.map((item) => item.task);
  state.done = paired.map((item) => item.done);
  saveState();
  renderBoard();
  renderEditor();
  updateSaveStatus("Shuffled and saved");
  previousBingoCount = getBingoCount();
}

function resetBoard() {
  state.done = [];
  resetTodayHistory();
  saveState();
  renderBoard();
  renderHistory();
  updateSaveStatus("Today reset, including bingo graph");
  previousBingoCount = 0;
}

function changeBoardSize() {
  const nextSize = normalizeSize(boardSize.value);
  state.size = nextSize;
  state.tasks = normalizeTasks(state.tasks, nextSize);
  state.done = normalizeDone(state.done, nextSize);
  saveState();
  renderBoard();
  renderEditor();
  updateSaveStatus(`${nextSize} by ${nextSize} layout saved`);
  previousBingoCount = getBingoCount();
}

document.querySelector("#saveTasks").addEventListener("click", saveTasksFromEditor);
document.querySelector("#shuffleTasks").addEventListener("click", shuffleTasks);
document.querySelector("#resetBoard").addEventListener("click", resetBoard);
document.querySelector("#closeCelebration").addEventListener("click", hideCelebration);
boardSize.addEventListener("change", changeBoardSize);
celebration.addEventListener("click", (event) => {
  if (event.target === celebration) hideCelebration();
});

renderEditor();
renderBoard();
renderHistory();
saveState();
updateSaveStatus(startupStatus);
previousBingoCount = getBingoCount();
