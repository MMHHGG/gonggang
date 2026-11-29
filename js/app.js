// =========================================================
// 공강 뭐하지? 동작 코드
// data.js 를 먼저 불러온 뒤 실행돼요 (LOCATIONS, PURPOSES, TIMES, RECOMMENDATIONS 사용)
// =========================================================

// ---------- 설정 ----------
const LOADING_MS = 3000;                       // 추천 중 화면을 보여줄 시간 (3초)
const EMOJIS = ["🎉", "✨", "🙌", "🎊", "⭐"];   // 결과가 뜰 때 떠오를 이모지

// ---------- 1. 사용자가 고른 값 ----------
const choice = { location: null, purpose: null, time: null };

// 선택 단계 정보: 화면 이름, 고를 목록, 헤더에 보일 이름
const STEPS = [
  { key: "location", label: "위치", list: LOCATIONS },
  { key: "purpose",  label: "목적", list: PURPOSES },
  { key: "time",     label: "시간", list: TIMES },
];

// 화면 순서
const ORDER = ["start", "location", "purpose", "time", "loading", "result"];
let current = "start";

// ---------- 2. 화면 전환 ----------
function showScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + name).classList.add("active");
  current = name;
  updateSteps();
  window.scrollTo(0, 0);
}

// 헤더의 "1 위치 · 2 목적 · 3 시간" 진행 표시
function updateSteps() {
  const box = document.getElementById("steps");
  const stepIndex = STEPS.findIndex((s) => s.key === current);
  box.hidden = stepIndex === -1;          // 선택 화면이 아니면 숨기기
  if (stepIndex === -1) return;

  box.innerHTML = "";
  STEPS.forEach((step, i) => {
    const li = document.createElement("li");
    let dot = i + 1;
    let text = step.label;
    if (i < stepIndex) {                  // 이미 지난 단계: 체크 + 고른 값
      li.className = "done";
      dot = "✓";
      text = step.label + " · " + choice[step.key];
    } else if (i === stepIndex) {
      li.className = "current";
    }
    li.innerHTML = '<span class="dot">' + dot + '</span><span class="label"></span>';
    li.querySelector(".label").textContent = text;
    box.appendChild(li);
  });
}

// ---------- 3. 선택 버튼 만들기 ----------
// data.js 의 목록으로 버튼을 만들어서, 데이터와 버튼 글자가 항상 똑같게 해요
function buildOptions() {
  STEPS.forEach((step) => {
    const box = document.getElementById("options-" + step.key);
    step.list.forEach((value) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.innerHTML = '<span class="check" aria-hidden="true">✓</span><span></span>';
      btn.lastChild.textContent = value;
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => select(step.key, value, btn));
      box.appendChild(btn);
    });
  });
}

// 버튼을 누르면: 그 값을 기억하고, 그 버튼만 선택 표시, "다음" 버튼 켜기
function select(key, value, btn) {
  choice[key] = value;
  const box = document.getElementById("options-" + key);
  box.querySelectorAll(".option").forEach((b) => {
    b.classList.remove("selected");
    b.setAttribute("aria-pressed", "false");
  });
  btn.classList.add("selected");
  btn.setAttribute("aria-pressed", "true");
  document.querySelector('[data-next="' + key + '"]').disabled = false;
}

// ---------- 4. 추천 찾기 ----------
// 고른 시간 · 목적 · 위치가 모두 같은 데이터를 순위대로 가져와요
function findRecommendations() {
  return RECOMMENDATIONS
    .filter((r) =>
      r.time === choice.time &&
      r.purpose === choice.purpose &&
      r.location === choice.location)
    .sort((a, b) => a.rank - b.rank);
}

// 고른 조건을 동그란 태그로 보여주기
function fillChips(boxId) {
  const box = document.getElementById(boxId);
  box.innerHTML = "";
  STEPS.forEach((step) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = step.label + " · " + choice[step.key];
    box.appendChild(chip);
  });
}

// 결과 카드 만들기
function showResults() {
  const results = findRecommendations();
  const box = document.getElementById("result-cards");
  box.innerHTML = "";

  if (results.length === 0) {             // 혹시 데이터가 없을 때
    box.innerHTML = '<article class="card"><p class="card-text">이 조합의 추천을 찾지 못했어요. 조건을 바꿔서 다시 해보세요.</p></article>';
    return;
  }

  results.forEach((r) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = '<span class="badge">추천 ' + r.rank + '</span><p class="card-text"></p>';
    card.querySelector(".card-text").textContent = r.text;
    box.appendChild(card);
  });
}

// ---------- 5. 추천 중 → 결과 ----------
function startRecommend() {
  fillChips("loading-chips");
  showScreen("loading");
  setTimeout(() => {
    fillChips("result-chips");
    showResults();
    showScreen("result");
    burstEmoji();
  }, LOADING_MS);
}

// ---------- 6. 완료 이모지 효과 ----------
function burstEmoji() {
  const layer = document.getElementById("emoji-layer");
  for (let i = 0; i < 14; i++) {
    const e = document.createElement("span");
    e.className = "emoji";
    e.textContent = EMOJIS[i % EMOJIS.length];
    e.style.left = Math.random() * 92 + 2 + "%";            // 가로 위치 랜덤
    e.style.animationDelay = Math.random() * 0.6 + "s";     // 출발 시간 랜덤
    e.addEventListener("animationend", () => e.remove());   // 끝나면 사라지기
    layer.appendChild(e);
  }
}

// ---------- 7. 처음으로 (선택 초기화) ----------
function resetAll() {
  choice.location = choice.purpose = choice.time = null;
  document.querySelectorAll(".option").forEach((b) => {
    b.classList.remove("selected");
    b.setAttribute("aria-pressed", "false");
  });
  document.querySelectorAll("[data-next]").forEach((b) => (b.disabled = true));
  showScreen("start");
}

// ---------- 8. 버튼 연결 ----------
buildOptions();

document.getElementById("start-btn").addEventListener("click", () => showScreen("location"));
document.getElementById("logo-btn").addEventListener("click", resetAll);
document.getElementById("home-btn").addEventListener("click", resetAll);
document.getElementById("retry-btn").addEventListener("click", () => showScreen("location")); // 고른 값은 유지

// "다음" 버튼: 위치 → 목적 → 시간 → 추천 중
document.querySelectorAll("[data-next]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.next;
    if (key === "time") startRecommend();
    else showScreen(ORDER[ORDER.indexOf(key) + 1]);
  });
});

// "이전" 버튼: 바로 앞 화면으로
document.querySelectorAll("[data-prev]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen(ORDER[ORDER.indexOf(current) - 1]));
});
