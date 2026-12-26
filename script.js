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

// --- 効果音（Web Audio API） ---
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playTone(frequency, duration, type = "sine", startTimeOffset = 0, volume = 0.25) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + startTimeOffset;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

// 残り3, 2, 1秒の「ピッ」
function playCountdownSound() {
  playTone(880, 0.12, "sine", 0, 0.25);
}

// 1分経過（ロスタイム開始）の「ピピーッ！」
function playLossTimeSound() {
  playTone(1046, 0.15, "triangle", 0, 0.3);
  playTone(1318, 0.35, "triangle", 0.18, 0.3);
}

// ロスタイム終了（+10秒）の「ブーッ！」
function playTimeUpSound() {
  playTone(220, 0.7, "sawtooth", 0, 0.2);
}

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
    historyList.innerHTML = '<div class="history-empty">まだ<ruby>履歴<rt>りれき</rt></ruby>はありません</div>';
    return;
  }

  history.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <span class="history-num">${index + 1}.</span>
      <span class="history-mod">${item.modifier}</span> /
      <span class="history-noun">${item.noun}</span>
    `;
    historyList.appendChild(div);
  });
}

// お題生成イベント
generateBtn.addEventListener("click", () => {
  const mod = drawModifier();
  const noun = drawNoun();
  modifierText.innerHTML = mod;
  nounText.innerHTML = noun;
  addHistory(mod, noun);
  showPrompt();
});

rerollModifierBtn.addEventListener("click", () => {
  const mod = drawModifier();
  const noun = nounText.innerHTML;
  modifierText.innerHTML = mod;
  addHistory(mod, noun);
  animateCard();
});

rerollNounBtn.addEventListener("click", () => {
  const mod = modifierText.innerHTML;
  const noun = drawNoun();
  nounText.innerHTML = noun;
  addHistory(mod, noun);
  animateCard();
});

resetBtn.addEventListener("click", () => {
  modifierText.innerHTML = "";
  nounText.innerHTML = "";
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
    timerStatus.innerHTML =
      elapsedSeconds === 0
        ? 'おえかきタイマー（1<ruby>分<rt>ぷん</rt></ruby>＋ロスタイム10<ruby>秒<rt>びょう</rt></ruby>）'
        : 'おえかき<ruby>中<rt>ちゅう</rt></ruby>！';
  } else if (elapsedSeconds < MAIN_TIME + LOSS_TIME) {
    const lossElapsed = elapsedSeconds - MAIN_TIME;
    timerSection.classList.add("loss-time");
    timerStatus.innerHTML = 'ロスタイム！ペンを<ruby>置<rt>お</rt></ruby>いてください！';
    timerDisplay.innerHTML = `+${String(lossElapsed).padStart(2, "0")}<ruby>秒<rt>びょう</rt></ruby>`;
  } else {
    timerSection.classList.add("time-up");
    timerStatus.innerHTML = '<ruby>終了<rt>しゅうりょう</rt></ruby>！ペンを<ruby>置<rt>お</rt></ruby>いてください！';
    timerDisplay.innerHTML = `+${LOSS_TIME}<ruby>秒<rt>びょう</rt></ruby>`;
    stopTimer();
    timerStartBtn.disabled = true;
    timerStartBtn.innerHTML = '<ruby>終了<rt>しゅうりょう</rt></ruby>';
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
  // スマホ向けにユーザー操作のタイミングで音声を有効化
  initAudio();

  if (timerInterval !== null) {
    stopTimer();
    timerStartBtn.innerHTML = '<ruby>再開<rt>さいかい</rt></ruby>';
    return;
  }
  if (elapsedSeconds >= MAIN_TIME + LOSS_TIME) return;

  timerStartBtn.innerHTML = '<ruby>一時停止<rt>いちじていし</rt></ruby>';
  timerStartBtn.classList.add("running");
  updateTimerUI();

  timerInterval = setInterval(() => {
    elapsedSeconds += 1;

    // 音の鳴るタイミング
    if (elapsedSeconds === MAIN_TIME - 3 || elapsedSeconds === MAIN_TIME - 2 || elapsedSeconds === MAIN_TIME - 1) {
      playCountdownSound();
    } else if (elapsedSeconds === MAIN_TIME) {
      playLossTimeSound();
    } else if (elapsedSeconds === MAIN_TIME + LOSS_TIME) {
      playTimeUpSound();
    }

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