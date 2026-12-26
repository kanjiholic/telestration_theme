const promptCard = document.getElementById("promptCard");
const placeholderText = document.getElementById("placeholderText");
const promptContent = document.getElementById("promptContent");
const modifierText = document.getElementById("modifierText");
const nounText = document.getElementById("nounText");

const generateBtn = document.getElementById("generateBtn");
const rerollModifierBtn = document.getElementById("rerollModifierBtn");
const rerollNounBtn = document.getElementById("rerollNounBtn");
const resetBtn = document.getElementById("resetBtn");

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

// プールから1つ取り出す（空になったら補充してシャッフル）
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

// カードを軽く弾ませる演出
function animateCard() {
  promptCard.classList.remove("pop");
  void promptCard.offsetWidth; // リフローを強制してアニメーションを再生
  promptCard.classList.add("pop");
}

// お題を表示状態にする
function showPrompt() {
  placeholderText.classList.add("hidden");
  promptContent.classList.remove("hidden");
  rerollModifierBtn.disabled = false;
  rerollNounBtn.disabled = false;
  resetBtn.disabled = false;
  animateCard();
}

// 「お題を生成する！」ボタン
generateBtn.addEventListener("click", () => {
  modifierText.textContent = drawModifier();
  nounText.textContent = drawNoun();
  showPrompt();
});

// 「修飾語だけ変える」ボタン
rerollModifierBtn.addEventListener("click", () => {
  modifierText.textContent = drawModifier();
  animateCard();
});

// 「名詞だけ変える」ボタン
rerollNounBtn.addEventListener("click", () => {
  nounText.textContent = drawNoun();
  animateCard();
});

// 「リセット（お題を隠す）」ボタン
resetBtn.addEventListener("click", () => {
  modifierText.textContent = "";
  nounText.textContent = "";
  promptContent.classList.add("hidden");
  placeholderText.classList.remove("hidden");
  rerollModifierBtn.disabled = true;
  rerollNounBtn.disabled = true;
  resetBtn.disabled = true;
});