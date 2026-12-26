const promptCard = document.getElementById("promptCard");
const placeholderText = document.getElementById("placeholderText");
const promptContent = document.getElementById("promptContent");
const modifierText = document.getElementById("modifierText");
const nounText = document.getElementById("nounText");

const generateBtn = document.getElementById("generateBtn");
const rerollModifierBtn = document.getElementById("rerollModifierBtn");
const rerollNounBtn = document.getElementById("rerollNounBtn");
const resetBtn = document.getElementById("resetBtn");

// 履歴関連
const openHistoryBtn = document.getElementById("openHistoryBtn");
const confirmModal = document.getElementById("confirmModal");
const confirmYesBtn = document.getElementById("confirmYesBtn");
const confirmNoBtn = document.getElementById("confirmNoBtn");
const historyModal = document.getElementById("historyModal");
const closeHistoryBtn = document.getElementById("closeHistoryBtn");
const historyList = document.getElementById("historyList");

const HISTORY_STORAGE_KEY = "telestration_history_v1";
const MAX_HISTORY = 100;

// タイマー関連
const timerSection = document.getElementById("timerSection");
const timerStatus = document.getElementById("timerStatus");
const timerDisplay = document.getElementById("timerDisplay");
const timerStartBtn = document.getElementById("timerStartBtn");
const timerResetBtn = document.getElementById("timerResetBtn");

const MAIN_TIME = 60; // 60秒（カウントダウン）
const LOSS_TIME = 10; // 10秒（カウントアップ）
let elapsedSeconds = 0;
let timerInterval = null;

// 重複防止用の残りリスト（プール）
let modifierPool = [];
let nounPool = [];

// 配列をシャッフルする関数（フィッシャー–イェーツ）
function shuffle(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

function drawModifier() {
  if (modifierPool.length === 0) {
    modifierPool = shuffle(modifiers);
  }
  return modifierPool.pop();
}

function drawNoun() {
  if (nounPool.length === 0) {
    nounPool = shuffle(nouns);
  }
  return nounPool.pop();
}

function animateCard() {
  promptCard.classList.remove("pop");
  void promptCard.offsetWidth;
  promptCard.classList.add("pop");
}

function showPrompt() {
  placeholderText.classList.add("hidden");
  promptContent.classList.remove("hidden");
  rerollModifierBtn.disabled = false;
  rerollNounBtn.disabled = false;
  resetBtn.disabled = false;
  animateCard();
}

// 履歴の読み込み・保存
function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function addHistory(modifier, noun) {
  const history = loadHistory();
  history.unshift({ modifier, noun });
  if (history.length > MAX_HISTORY) {
    history.length = MAX_HISTORY;
  }
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
}

function renderHistory() {
  const history = loadHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = '<div class="history-empty">まだ履歴はありません</div>';
    return;
  }

  history.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <span class="history-num">${index + 1}.</span>
      <span class="history-mod">${escapeHtml(item.modifier)}</span> /
      <span class="history-noun">${escapeHtml(item.noun)}</span>
    `;
    historyList.appendChild(div);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// お題生成イベント
generateBtn.addEventListener("click", () => {
  const mod = drawModifier();
  const noun = drawNoun();
  modifierText.textContent = mod;
  nounText.textContent = noun;
  addHistory(mod, noun);
  showPrompt();
});

rerollModifierBtn.addEventListener("click", () => {
  const mod = drawModifier();
  const noun = nounText.textContent;
  modifierText.textContent = mod;
  addHistory(mod, noun);
  animateCard();
});

rerollNounBtn.addEventListener("click", () => {
  const mod = modifierText.textContent;
  const noun = drawNoun();
  nounText.textContent = noun;
  addHistory(mod, noun);
  animateCard();
});

resetBtn.addEventListener("click", () => {
  modifierText.textContent = "";
  nounText.textContent = "";
  promptContent.classList.add("hidden");
  placeholderText.classList.remove("hidden");
  rerollModifierBtn.disabled = true;
  rerollNounBtn.disabled = true;
  resetBtn.disabled = true;
});

// 履歴モーダルイベント
openHistoryBtn.addEventListener("click", () => {
  confirmModal.classList.remove("hidden");
});

confirmNoBtn.addEventListener("click", () => {
  confirmModal.classList.add("hidden");
});

confirmYesBtn.addEventListener("click", () => {
  confirmModal.classList.add("hidden");
  renderHistory();
  historyModal.classList.remove("hidden");
});

closeHistoryBtn.addEventListener("click", () => {
  historyModal.classList.add("hidden");
});

// モーダル外タップで閉じる
[confirmModal, historyModal].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.add("hidden");
    }
  });
});

// タイマー表示更新
function updateTimerUI() {
  timerSection.classList.remove("loss-time", "time-up");

  if (elapsedSeconds < MAIN_TIME) {
    const remaining = MAIN_TIME - elapsedSeconds;
    const min = String(Math.floor(remaining / 60)).padStart(2, "0");
    const sec = String(remaining % 60).padStart(2, "0");
    timerDisplay.textContent = `${min}:${sec}`;
    timerStatus.textContent =
      elapsedSeconds === 0
        ? "おえかきタイマー（1分＋ロスタイム10秒）"
        : "おえかき中！";
  } else if (elapsedSeconds < MAIN_TIME + LOSS_TIME) {
    const lossElapsed = elapsedSeconds - MAIN_TIME;
    timerSection.classList.add("loss-time");
    timerStatus.textContent = "ロスタイム！ペンを置いてください！";
    timerDisplay.textContent = `+${String(lossElapsed).padStart(2, "0")}秒`;
  } else {
    timerSection.classList.add("time-up");
    timerStatus.textContent = "終了！ペンを置いてください！";
    timerDisplay.textContent = `+${LOSS_TIME}秒`;
    stopTimer();
    timerStartBtn.disabled = true;
    timerStartBtn.textContent = "終了";
  }
}

function stopTimer() {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  timerStartBtn.classList.remove("running");
}

timerStartBtn.addEventListener("click", () => {
  if (timerInterval !== null) {
    stopTimer();
    timerStartBtn.textContent = "再開";
    return;
  }
  if (elapsedSeconds >= MAIN_TIME + LOSS_TIME) return;

  timerStartBtn.textContent = "一時停止";
  timerStartBtn.classList.add("running");
  updateTimerUI();

  timerInterval = setInterval(() => {
    elapsedSeconds += 1;
    updateTimerUI();
  }, 1000);
});

timerResetBtn.addEventListener("click", () => {
  stopTimer();
  elapsedSeconds = 0;
  timerStartBtn.disabled = false;
  timerStartBtn.textContent = "スタート";
  updateTimerUI();
});

updateTimerUI();