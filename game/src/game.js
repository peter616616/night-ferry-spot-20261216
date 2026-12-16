// Night Ferry: Twin Crossings — game state, input and the render loop.
// scenes.js paints the two crossings; this file owns everything the player
// does to them: guessing, markers, hints, the clock, score and settling up.

import { LEVELS, PANEL_WIDTH, PANEL_HEIGHT } from "./levels.js";
import { paintScene } from "./scenes.js";
import { playFound, playMiss, playHint, playComplete, playTick, setSoundEnabled } from "./audio.js";

const els = {
  left: document.getElementById("panel-left"),
  right: document.getElementById("panel-right"),
  remainingNumber: document.getElementById("remaining-number"),
  remainingPill: document.getElementById("remaining-pill"),
  level: document.getElementById("hud-level"),
  found: document.getElementById("hud-found"),
  time: document.getElementById("hud-time"),
  score: document.getElementById("hud-score"),
  streak: document.getElementById("hud-streak"),
  timeFill: document.getElementById("time-fill"),
  message: document.getElementById("message"),
  hintButton: document.getElementById("btn-hint"),
  hintCount: document.getElementById("hint-count"),
  restartButton: document.getElementById("btn-restart"),
  soundButton: document.getElementById("btn-sound"),
  dots: document.getElementById("level-dots"),
  overlay: document.getElementById("overlay"),
  overlayStars: document.getElementById("overlay-stars"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayText: document.getElementById("overlay-text"),
  overlayStats: document.getElementById("overlay-stats"),
  nextButton: document.getElementById("btn-next"),
};
const contexts = [els.left.getContext("2d"), els.right.getContext("2d")];

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  secondsLeft: 180,
  secondsTotal: 180,
  playing: true,
  cleared: new Set(),
  hint: null, // { diff, until }
  misses: [], // { side, x, y, until }
  pops: [], // { diff, startedAt }
  reticle: { side: 0, x: PANEL_WIDTH / 2, y: PANEL_HEIGHT / 2, visible: false },
  lastTickSecond: -1,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;
const nowSeconds = () => performance.now() / 1000;

function formatTime(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function say(text, mood = "") {
  els.message.textContent = text;
  els.message.className = mood;
}

function refreshHud(popPill = false) {
  els.remainingNumber.textContent = String(remaining());
  els.level.textContent = `${state.levelIndex + 1} of ${LEVELS.length} · ${level().name}`;
  els.found.textContent = `${state.found.size} / ${level().differences.length}`;
  els.time.textContent = formatTime(state.secondsLeft);
  els.time.classList.toggle("danger", state.secondsLeft <= 30);
  els.score.textContent = String(state.score);
  els.streak.textContent = state.streak >= 2 ? `×${state.streak} 🔥` : "—";
  els.hintCount.textContent = `(${state.hintsLeft})`;
  els.hintButton.disabled = state.hintsLeft <= 0 || !state.playing || remaining() === 0;
  const fraction = Math.max(0, state.secondsLeft / state.secondsTotal);
  els.timeFill.style.width = `${fraction * 100}%`;
  els.timeFill.classList.toggle("danger", state.secondsLeft <= 30);
  if (popPill) {
    els.remainingPill.classList.remove("pop");
    void els.remainingPill.offsetWidth;
    els.remainingPill.classList.add("pop");
  }
  [...els.dots.children].forEach((dot, i) => {
    dot.classList.toggle("current", i === state.levelIndex);
    dot.classList.toggle("cleared", state.cleared.has(i));
    dot.textContent = state.cleared.has(i) ? "✓" : String(i + 1);
  });
}

function startLevel(index, keepScore = true) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.secondsLeft = level().seconds;
  state.secondsTotal = level().seconds;
  state.playing = true;
  state.hint = null;
  state.misses = [];
  state.pops = [];
  state.lastTickSecond = -1;
  if (!keepScore) state.score = 0;
  els.overlay.hidden = true;
  say(`${level().name} — ${level().brief}`);
  refreshHud();
}

function guess(side, x, y) {
  if (!state.playing) return;
  const candidates = level().differences
    .filter((diff) => !state.found.has(diff.id))
    .map((diff) => ({ diff, dist: Math.hypot(diff.x - x, diff.y - y) }))
    .filter(({ diff, dist }) => dist <= diff.r + 6)
    .sort((a, b) => a.dist - b.dist);
  if (candidates.length > 0) {
    const { diff } = candidates[0];
    state.found.add(diff.id);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.pops.push({ diff, startedAt: nowSeconds() });
    if (state.hint?.diff.id === diff.id) state.hint = null;
    playFound(state.streak);
    if (remaining() === 0) {
      completeLevel();
    } else {
      say(`Found it! ${diff.label}  +${gained} · ${remaining()} to go.`, "good");
    }
    refreshHud(true);
    return;
  }
  // a miss: a red cross where you clicked, five seconds off the clock
  state.streak = 0;
  state.mistakes += 1;
  state.score = Math.max(0, state.score - 25);
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.misses.push({ side, x, y, until: nowSeconds() + 0.9 });
  const canvas = side === 0 ? els.left : els.right;
  canvas.classList.remove("shake");
  void canvas.offsetWidth;
  canvas.classList.add("shake");
  playMiss();
  say("No — that detail is the same in both crossings. −5 seconds.", "bad");
  refreshHud();
  if (state.secondsLeft <= 0) timeUp();
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0 || remaining() === 0) return;
  const unfound = level().differences.filter((diff) => !state.found.has(diff.id));
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = { diff, until: nowSeconds() + 3.2 };
  playHint();
  say("The harbour bell rings somewhere near a difference… watch for the pulsing ring.", "");
  refreshHud();
}

function starsForLevel() {
  if (state.mistakes <= 2 && state.hintsUsed === 0) return 3;
  if (state.mistakes <= 5 && state.hintsUsed <= 1) return 2;
  return 1;
}

function completeLevel() {
  state.playing = false;
  state.cleared.add(state.levelIndex);
  const timeBonus = Math.round(state.secondsLeft) * 2;
  state.score += timeBonus;
  playComplete();
  const last = state.levelIndex === LEVELS.length - 1;
  const stars = starsForLevel();
  els.overlayStars.textContent = "★★★☆☆☆".slice(3 - stars, 6 - stars);
  els.overlayTitle.textContent = last ? "Home harbour reached!" : `${level().name} — clear!`;
  els.overlayText.textContent = last
    ? "Every crossing compared, every changed detail found. The ferry ties up as the market opens. Fine eyes, keeper of the twin crossings."
    : `All ${level().differences.length} differences found. The ferry sails on into the night…`;
  els.overlayStats.innerHTML =
    `<div><span>Time left</span><strong>${formatTime(state.secondsLeft)}</strong></div>` +
    `<div><span>Time bonus</span><strong>+${timeBonus}</strong></div>` +
    `<div><span>Mistakes</span><strong>${state.mistakes}</strong></div>` +
    `<div><span>Score</span><strong>${state.score}</strong></div>`;
  els.nextButton.textContent = last ? "Sail the route again ↺" : "Next crossing →";
  els.overlay.hidden = false;
  els.nextButton.focus();
  say(`Crossing complete — ${level().differences.length} of ${level().differences.length} found.`, "good");
  refreshHud(true);
}

function timeUp() {
  if (!state.playing) return;
  state.playing = false;
  playMiss();
  els.overlayStars.textContent = "☆☆☆";
  els.overlayTitle.textContent = "The fog closed in…";
  els.overlayText.textContent =
    `Time ran out on ${level().name} with ${remaining()} difference${remaining() === 1 ? "" : "s"} still hiding. ` +
    "The twin crossings will wait — try the same route again.";
  els.overlayStats.innerHTML =
    `<div><span>Found</span><strong>${state.found.size} / ${level().differences.length}</strong></div>` +
    `<div><span>Mistakes</span><strong>${state.mistakes}</strong></div>` +
    `<div><span>Score</span><strong>${state.score}</strong></div>`;
  els.nextButton.textContent = "Try this crossing again ↺";
  els.overlay.hidden = false;
  els.nextButton.focus();
  refreshHud();
}

/* ---------------- drawing the play layer over the scenes ---------------- */

function drawFoundMarker(ctx, diff, time) {
  const pop = state.pops.find((p) => p.diff.id === diff.id);
  let scale = 1;
  if (pop) {
    const age = time - pop.startedAt;
    if (age < 0.45) scale = 1 + Math.sin((age / 0.45) * Math.PI) * 0.35;
  }
  const r = (diff.r + 4) * scale;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 5;
  ctx.strokeStyle = "#ffcf4d";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ff5a4d";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r - 4.5, 0, Math.PI * 2);
  ctx.stroke();
  // tick badge on the ring's shoulder
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = "#2fd4b6";
  ctx.beginPath();
  ctx.arc(bx, by, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 4.6, by + 0.4);
  ctx.lineTo(bx - 1.2, by + 3.8);
  ctx.lineTo(bx + 5, by - 3.6);
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, time) {
  if (!state.hint || time > state.hint.until) return;
  const { diff } = state.hint;
  const pulse = 1 + Math.sin(time * 6) * 0.13;
  ctx.save();
  ctx.strokeStyle = "#7de8d4";
  ctx.lineWidth = 3.4;
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -time * 26;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, (diff.r + 17) * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(125,232,212,0.16)";
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, (diff.r + 17) * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMisses(ctx, side, time) {
  for (const miss of state.misses) {
    if (miss.side !== side || time > miss.until) continue;
    const fade = Math.min(1, (miss.until - time) / 0.35);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "#ff5a4d";
    ctx.lineWidth = 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(miss.x - 11, miss.y - 11);
    ctx.lineTo(miss.x + 11, miss.y + 11);
    ctx.moveTo(miss.x + 11, miss.y - 11);
    ctx.lineTo(miss.x - 11, miss.y + 11);
    ctx.stroke();
    ctx.restore();
  }
}

function drawReticle(ctx, side) {
  const reticle = state.reticle;
  if (!reticle.visible || reticle.side !== side || !state.playing) return;
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.arc(reticle.x, reticle.y, 17, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[0, -24], [0, 24], [-24, 0], [24, 0]]) {
    ctx.moveTo(reticle.x + dx * 0.72, reticle.y + dy * 0.72);
    ctx.lineTo(reticle.x + dx, reticle.y + dy);
  }
  ctx.stroke();
  ctx.fillStyle = "#ffcf4d";
  ctx.beginPath();
  ctx.arc(reticle.x, reticle.y, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function render(time) {
  for (let side = 0; side < 2; side++) {
    const ctx = contexts[side];
    paintScene(ctx, level().id, side, time);
    for (const diff of level().differences) {
      if (state.found.has(diff.id)) drawFoundMarker(ctx, diff, time);
    }
    drawHintRing(ctx, time);
    drawMisses(ctx, side, time);
    drawReticle(ctx, side);
  }
}

/* ---------------- input ---------------- */

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_HEIGHT,
  };
}

[els.left, els.right].forEach((canvas, side) => {
  canvas.addEventListener("pointerdown", (event) => {
    const point = canvasPoint(canvas, event);
    state.reticle = { side, x: point.x, y: point.y, visible: false };
    guess(side, point.x, point.y);
  });
});

document.addEventListener("keydown", (event) => {
  const reticle = state.reticle;
  const step = event.shiftKey ? 26 : 11;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
    a: [-step, 0], d: [step, 0], w: [0, -step], s: [0, step],
  };
  if (moves[event.key]) {
    event.preventDefault();
    reticle.visible = true;
    reticle.x = Math.max(8, Math.min(PANEL_WIDTH - 8, reticle.x + moves[event.key][0]));
    reticle.y = Math.max(8, Math.min(PANEL_HEIGHT - 8, reticle.y + moves[event.key][1]));
  } else if (event.key === "Enter" || event.key === " ") {
    if (document.activeElement?.tagName === "BUTTON") return;
    event.preventDefault();
    reticle.visible = true;
    guess(reticle.side, reticle.x, reticle.y);
  } else if (event.key === "Tab") {
    if (state.playing) {
      event.preventDefault();
      reticle.side = 1 - reticle.side;
      reticle.visible = true;
      (reticle.side === 0 ? els.left : els.right).focus();
    }
  } else if (event.key === "h" || event.key === "H") {
    useHint();
  } else if (event.key === "r" || event.key === "R") {
    startLevel(state.levelIndex);
  }
});

els.hintButton.addEventListener("click", useHint);
els.restartButton.addEventListener("click", () => startLevel(state.levelIndex));
els.soundButton.addEventListener("click", () => {
  const on = els.soundButton.getAttribute("aria-pressed") !== "true";
  els.soundButton.setAttribute("aria-pressed", String(on));
  els.soundButton.textContent = on ? "🔊 Sound" : "🔇 Muted";
  setSoundEnabled(on);
});
els.nextButton.addEventListener("click", () => {
  if (remaining() === 0 && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1);
  } else if (remaining() === 0) {
    state.cleared.clear();
    startLevel(0, false);
  } else {
    startLevel(state.levelIndex);
  }
});

LEVELS.forEach((lvl, i) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.textContent = String(i + 1);
  dot.title = `${lvl.name} — ${lvl.differences.length} differences`;
  dot.setAttribute("aria-label", `Go to crossing ${i + 1}: ${lvl.name}`);
  dot.addEventListener("click", () => startLevel(i));
  els.dots.appendChild(dot);
});

/* ---------------- clock and boot ---------------- */

let lastFrame = performance.now();
function frame(stamp) {
  const delta = Math.min(0.1, (stamp - lastFrame) / 1000);
  lastFrame = stamp;
  if (state.playing) {
    state.secondsLeft -= delta;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      refreshHud();
      timeUp();
    } else if (Math.floor(state.secondsLeft * 4) !== Math.floor((state.secondsLeft + delta) * 4)) {
      refreshHud();
    }
  }
  state.misses = state.misses.filter((miss) => nowSeconds() <= miss.until);
  state.pops = state.pops.filter((pop) => nowSeconds() - pop.startedAt < 0.6);
  render(stamp / 1000);
  requestAnimationFrame(frame);
}

// Optional URL parameters set up a mid-game pose (used for screenshots and
// for sharing a particular crossing): ?level=2&found=3&hint=1&time=95
function applyUrlPose() {
  const params = new URLSearchParams(location.search);
  const levelParam = Number(params.get("level"));
  if (levelParam >= 1 && levelParam <= LEVELS.length) startLevel(levelParam - 1);
  const foundParam = Number(params.get("found"));
  if (foundParam > 0) {
    for (const diff of level().differences.slice(0, foundParam)) state.found.add(diff.id);
    state.score += foundParam * 125;
    say(`${state.found.size} found so far — ${remaining()} still hiding between the crossings.`, "good");
  }
  const timeParam = Number(params.get("time"));
  if (timeParam > 0) state.secondsLeft = Math.min(timeParam, state.secondsTotal);
  if (params.get("hint") === "1" && remaining() > 0) {
    const diff = level().differences.find((d) => !state.found.has(d.id));
    state.hint = { diff, until: nowSeconds() + 600 };
    state.hintsLeft = Math.max(0, state.hintsLeft - 1);
    state.hintsUsed += 1;
    say("The harbour bell rings somewhere near a difference… watch for the pulsing ring.", "");
  }
  if (params.get("complete") === "1") {
    for (const diff of level().differences) state.found.add(diff.id);
    state.score += level().differences.length * 125;
    completeLevel();
  }
  refreshHud();
}

startLevel(0);
applyUrlPose();
requestAnimationFrame(frame);
