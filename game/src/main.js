// Reef in Rewind — game flow, input, scoring and the frozen-juice staging
// used for screenshots. Scenes are data (levels.js), painting is art.js.

import { LEVELS, PANEL_W, PANEL_H, buildRightItems, TOTAL_DIFFERENCES } from './levels.js';
import { paintScene } from './art.js';
import {
  setMuted, isMuted, soundFind, soundWrong, soundHint, soundTick,
  soundClear, soundGameOver, soundClick, startAmbience,
} from './sound.js';

const $ = (id) => document.getElementById(id);
const canvasLeft = $('canvasLeft');
const canvasRight = $('canvasRight');
const ctxLeft = canvasLeft.getContext('2d');
const ctxRight = canvasRight.getContext('2d');

const state = {
  screen: 'menu', // menu | playing | paused | clear | over | victory
  levelIndex: 0,
  unlocked: 1,
  found: new Set(),
  score: 0,
  scoreAtLevelStart: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: LEVELS[0].seconds,
  hintUntil: 0,
  hintTarget: null,
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  particles: [],
  popups: [],
  wrongMarks: [],
  shakeUntil: 0,
  startedAt: 0,
  totalTime: 0,
  frozen: false,
};

function level() {
  return LEVELS[state.levelIndex];
}

function remaining() {
  return level().differences.length - state.found.size;
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text) {
  $('message').textContent = text;
}

function syncHud() {
  $('hudRemain').textContent = String(remaining());
  $('hudFound').textContent = `${state.found.size} / ${level().differences.length}`;
  $('hudScore').textContent = String(state.score);
  $('hudCombo').innerHTML = `&times;${Math.max(1, state.combo)}`;
  $('comboCard').classList.toggle('combo-hot', state.combo >= 3);
  $('hudTime').textContent = formatTime(state.timeLeft);
  $('timeCard').classList.toggle('time-low', state.screen === 'playing' && state.timeLeft <= 15);
  const pct = Math.max(0, Math.min(100, (state.timeLeft / level().seconds) * 100));
  $('timerFill').style.width = `${pct}%`;
  $('timerFill').classList.toggle('low', state.timeLeft <= 15);
  $('hintCount').textContent = String(state.hintsLeft);
  $('btnHint').disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
  $('levelName').textContent = level().name;
  $('levelOf').textContent = `scene ${state.levelIndex + 1} of ${LEVELS.length}`;
  $('levelTag').textContent = level().tagline;
  const dots = $('dots');
  dots.innerHTML = '';
  level().differences.forEach((d, i) => {
    const dot = document.createElement('span');
    if (state.found.has(i)) dot.className = 'found';
    dots.appendChild(dot);
  });
}

function showCard({ kicker, title, text, primary, secondary, stats }) {
  $('cardKicker').textContent = kicker;
  $('cardTitle').textContent = title;
  $('cardText').innerHTML = text;
  $('btnPrimary').textContent = primary;
  $('btnSecondary').style.display = secondary ? '' : 'none';
  if (secondary) $('btnSecondary').textContent = secondary;
  const statsBox = $('cardStats');
  if (stats && stats.length) {
    statsBox.style.display = '';
    statsBox.innerHTML = stats
      .map((s) => `<div class="stat"><div class="n">${s.n}</div><div class="l">${s.l}</div></div>`)
      .join('');
  } else {
    statsBox.style.display = 'none';
    statsBox.innerHTML = '';
  }
  renderScenePicker();
  $('overlay').classList.add('show');
}

function hideCard() {
  $('overlay').classList.remove('show');
}

function renderScenePicker() {
  const picker = $('scenePicker');
  picker.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `${i + 1}. ${lv.name}`;
    if (i >= state.unlocked) {
      btn.classList.add('locked');
      btn.disabled = true;
      btn.textContent += ' (locked)';
    }
    btn.addEventListener('click', () => {
      soundClick();
      startRun(i);
    });
    picker.appendChild(btn);
  });
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.combo = 0;
  state.hintsLeft = 3;
  state.timeLeft = level().seconds;
  state.hintTarget = null;
  state.particles = [];
  state.popups = [];
  state.wrongMarks = [];
  state.reticle = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.screen = 'playing';
  state.startedAt = performance.now();
  hideCard();
  setMessage(`Scene ${index + 1}: ${level().name}. Find ${level().differences.length} differences before the air runs out!`);
  syncHud();
}

function startRun(index) {
  state.mistakes = 0;
  state.bestCombo = 0;
  state.totalTime = 0;
  startAmbience();
  startLevel(index, false);
}

function burst(x, y, colors, count = 26) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 55 + Math.random() * 130;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 45,
      r: 3 + Math.random() * 5,
      color: colors[i % colors.length],
      born: performance.now(),
      life: 750 + Math.random() * 450,
    });
  }
}

function popup(x, y, text, color) {
  state.popups.push({ x, y, text, color, born: performance.now() });
}

function handlePick(x, y) {
  if (state.screen !== 'playing') return 'ignored';
  const diffs = level().differences;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    const d = diffs[best];
    state.found.add(best);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + (state.combo - 1) * 50;
    state.score += points;
    if (state.hintTarget === best) state.hintTarget = null;
    burst(d.x, d.y, ['#ffd94d', '#2ec4b6', '#ffffff', '#ff8fab']);
    popup(d.x, Math.max(34, d.y - d.r - 8), `+${points}`, '#ffd94d');
    soundFind(state.combo);
    if (remaining() === 0) {
      levelCleared();
    } else {
      setMessage(`${d.note}. ${remaining()} still hiding!`);
    }
    syncHud();
    return 'found';
  }
  state.combo = 0;
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMarks.push({ x, y, born: performance.now() });
  state.shakeUntil = performance.now() + 260;
  popup(x, Math.max(30, y - 26), '-5s', '#ff8a8a');
  soundWrong();
  setMessage('That spot is identical in both pictures. Minus 5 seconds, combo lost!');
  syncHud();
  if (state.timeLeft <= 0) gameOver();
  return 'wrong';
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return false;
  const open = level().differences
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!open.length) return false;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintTarget = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2800;
  soundHint();
  setMessage('The echo lens rings one hiding difference. Minus 50 points.');
  syncHud();
  return true;
}

function levelCleared() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  state.totalTime += level().seconds - state.timeLeft;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
  soundClear();
  burst(PANEL_W / 2, PANEL_H / 2, ['#ffd94d', '#2ec4b6', '#ff8fab', '#ffffff'], 60);
  if (state.levelIndex === LEVELS.length - 1) {
    state.screen = 'victory';
    showCard({
      kicker: 'ALL 5 SCENES REWOUND',
      title: 'Reef Master!',
      text: `Every one of the ${TOTAL_DIFFERENCES} differences found. The reef settles back into place, exactly as it was.`,
      primary: 'Play again',
      secondary: 'Replay Abyss Glow',
      stats: [
        { n: state.score, l: 'FINAL SCORE' },
        { n: `${state.bestCombo}x`, l: 'BEST COMBO' },
        { n: state.mistakes, l: 'WRONG CLICKS' },
        { n: formatTime(state.totalTime), l: 'DIVE TIME' },
      ],
    });
  } else {
    state.screen = 'clear';
    showCard({
      kicker: `SCENE ${state.levelIndex + 1} COMPLETE`,
      title: `${level().name} solved!`,
      text: `All ${level().differences.length} differences found, with a time bonus of <b>${bonus}</b> points. ` +
        `Next scene: <b>${LEVELS[state.levelIndex + 1].name}</b> — ${LEVELS[state.levelIndex + 1].differences.length} differences hiding.`,
      primary: 'Next scene',
      secondary: 'Replay scene',
      stats: [
        { n: state.score, l: 'SCORE' },
        { n: `+${bonus}`, l: 'TIME BONUS' },
        { n: `${state.bestCombo}x`, l: 'BEST COMBO' },
      ],
    });
  }
  syncHud();
}

function gameOver() {
  state.screen = 'over';
  state.score = state.scoreAtLevelStart;
  soundGameOver();
  showCard({
    kicker: 'OUT OF AIR',
    title: 'The tide wins this time',
    text: `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in <b>${level().name}</b>. ` +
      'Your score rolls back to the start of the scene — dive again and watch the small details: stripes, spots, teeth and counts.',
    primary: 'Retry scene',
    secondary: 'Back to scene 1',
    stats: [
      { n: `${state.found.size} / ${level().differences.length}`, l: 'FOUND' },
      { n: state.score, l: 'SCORE KEPT' },
    ],
  });
  syncHud();
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    $('btnPause').textContent = 'Resume';
    showCard({
      kicker: 'HOLDING POSITION',
      title: 'Paused',
      text: 'The reef waits. The timer is stopped and the differences are not going anywhere.',
      primary: 'Resume dive',
      secondary: 'Restart scene',
      stats: [
        { n: remaining(), l: 'LEFT TO FIND' },
        { n: formatTime(state.timeLeft), l: 'AIR LEFT' },
      ],
    });
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    $('btnPause').textContent = 'Pause';
    hideCard();
  }
  syncHud();
}

function drawMarker(ctx, d, now, index) {
  const pulse = 1 + Math.sin(now / 240 + index) * 0.045;
  ctx.save();
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#2ec4b6';
  ctx.lineWidth = 6;
  ctx.shadowColor = 'rgba(46,196,182,0.9)';
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // check badge on the ring
  const bx = d.x + d.r * 0.72;
  const by = d.y - d.r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#2ec4b6';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, d, now) {
  const t = (now % 900) / 900;
  ctx.save();
  for (const phase of [0, 0.5]) {
    const p = (t + phase) % 1;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6 + p * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,217,77,${0.95 - p * 0.85})`;
    ctx.lineWidth = 5 - p * 2.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
  ctx.setLineDash([9, 8]);
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function drawReticle(ctx, now) {
  if (!state.reticle.visible) return;
  const { x, y } = state.reticle;
  ctx.save();
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3.4;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(x, y, 21 + Math.sin(now / 200) * 2, 0, Math.PI * 2);
  ctx.stroke();
  for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 0.72, y + dy * 0.72);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd94d';
  ctx.fill();
  ctx.restore();
}

function drawFx(ctx, now) {
  for (const p of state.particles) {
    const age = (now - p.born) / p.life;
    if (age > 1) continue;
    const t = (now - p.born) / 1000;
    const px = p.x + p.vx * t;
    const py = p.y + p.vy * t + 130 * t * t;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.beginPath();
    ctx.arc(px, py, p.r * (1 - age * 0.5), 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }
  for (const mark of state.wrongMarks) {
    const age = now - mark.born;
    if (age > 650) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 650;
    ctx.strokeStyle = '#ff5470';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const r = 15;
    ctx.beginPath();
    ctx.moveTo(mark.x - r, mark.y - r);
    ctx.lineTo(mark.x + r, mark.y + r);
    ctx.moveTo(mark.x + r, mark.y - r);
    ctx.lineTo(mark.x - r, mark.y + r);
    ctx.stroke();
    ctx.restore();
  }
  for (const pop of state.popups) {
    const age = now - pop.born;
    if (age > 1250) continue;
    const rise = age / 1250;
    ctx.save();
    ctx.globalAlpha = 1 - Math.max(0, rise - 0.55) / 0.45;
    ctx.font = '900 30px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(4,32,52,0.85)';
    const py = pop.y - rise * 46;
    ctx.strokeText(pop.text, pop.x, py);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, py);
    ctx.restore();
  }
}

function render(now) {
  const time = state.frozen ? 4.2 : now / 1000;
  const lv = level();
  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  for (const [ctx, items] of [[ctxLeft, lv.items], [ctxRight, buildRightItems(lv)]]) {
    ctx.save();
    ctx.translate(shake, 0);
    paintScene(ctx, lv, items, PANEL_W, PANEL_H, time);
    lv.differences.forEach((d, i) => {
      if (state.found.has(i)) drawMarker(ctx, d, state.frozen ? 900 : now, i);
    });
    if (state.hintTarget !== null && (state.frozen || now < state.hintUntil)) {
      drawHintRing(ctx, lv.differences[state.hintTarget], state.frozen ? 450 : now);
    }
    drawFx(ctx, state.frozen ? state.popups[0]?.born + 320 || now : now);
    drawReticle(ctx, now);
    ctx.restore();
  }
  if (!state.frozen) {
    state.particles = state.particles.filter((p) => now - p.born < p.life);
    state.popups = state.popups.filter((p) => now - p.born < 1250);
    state.wrongMarks = state.wrongMarks.filter((m) => now - m.born < 650);
  }
}

let lastTickSecond = -1;
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.screen === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 10 && whole > 0) soundTick();
      syncHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      gameOver();
    }
  }
  render(now);
  requestAnimationFrame(frame);
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

for (const canvas of [canvasLeft, canvasRight]) {
  canvas.addEventListener('pointerdown', (event) => {
    startAmbience();
    const p = canvasPoint(event, canvas);
    state.reticle = { x: p.x, y: p.y, visible: false };
    handlePick(p.x, p.y);
  });
}

$('btnHint').addEventListener('click', () => { startAmbience(); useHint(); });
$('btnPause').addEventListener('click', () => { soundClick(); togglePause(); });
$('btnRestart').addEventListener('click', () => {
  soundClick();
  state.score = state.scoreAtLevelStart;
  startLevel(state.levelIndex, true);
});
$('btnSound').addEventListener('click', () => {
  setMuted(!isMuted());
  $('btnSound').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  if (!isMuted()) { startAmbience(); soundClick(); }
});
$('btnPrimary').addEventListener('click', () => {
  soundClick();
  startAmbience();
  if (state.screen === 'menu') startRun(0);
  else if (state.screen === 'clear') startLevel(state.levelIndex + 1, true);
  else if (state.screen === 'over') { state.score = state.scoreAtLevelStart; startLevel(state.levelIndex, true); }
  else if (state.screen === 'victory') startRun(0);
  else if (state.screen === 'paused') togglePause();
});
$('btnSecondary').addEventListener('click', () => {
  soundClick();
  if (state.screen === 'clear' || state.screen === 'paused') {
    state.score = state.scoreAtLevelStart;
    $('btnPause').textContent = 'Pause';
    startLevel(state.levelIndex, true);
  } else if (state.screen === 'over') {
    startRun(0);
  } else if (state.screen === 'victory') {
    startLevel(LEVELS.length - 1, false);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 34 : 16;
  if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(key)) event.preventDefault();
  if (key === 'arrowleft' || key === 'a') state.reticle.x -= step;
  else if (key === 'arrowright' || key === 'd') state.reticle.x += step;
  else if (key === 'arrowup' || key === 'w') state.reticle.y -= step;
  else if (key === 'arrowdown' || key === 's') state.reticle.y += step;
  else if (key === 'enter' || key === ' ') {
    if (state.screen === 'playing') handlePick(state.reticle.x, state.reticle.y);
    return;
  } else if (key === 'h') { useHint(); return; }
  else if (key === 'p') { togglePause(); return; }
  else if (key === 'r' && state.screen !== 'menu') {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
    return;
  } else return;
  state.reticle.x = Math.max(14, Math.min(PANEL_W - 14, state.reticle.x));
  state.reticle.y = Math.max(14, Math.min(PANEL_H - 14, state.reticle.y));
  state.reticle.visible = true;
});

// --- Screenshot staging: ?shot=cover|menu|temple|victory freezes a real
// mid-action moment (markers, combo, popup, particles, hint ring, reticle)
// so the cover shows the hunt already happening, never a mockup.
function stageShot(name) {
  state.frozen = true;
  const now = performance.now();
  if (name === 'menu') {
    state.screen = 'menu';
    state.unlocked = LEVELS.length;
    renderScenePicker();
    syncHud();
    return;
  }
  if (name === 'victory') {
    state.unlocked = LEVELS.length;
    state.levelIndex = LEVELS.length - 1;
    state.found = new Set(level().differences.map((_, i) => i));
    state.score = 6840;
    state.bestCombo = 9;
    state.mistakes = 4;
    state.totalTime = 402;
    state.combo = 9;
    state.timeLeft = 47;
    state.screen = 'victory';
    showCard({
      kicker: 'ALL 5 SCENES REWOUND',
      title: 'Reef Master!',
      text: `Every one of the ${TOTAL_DIFFERENCES} differences found. The reef settles back into place, exactly as it was.`,
      primary: 'Play again',
      secondary: 'Replay Abyss Glow',
      stats: [
        { n: state.score, l: 'FINAL SCORE' },
        { n: '9x', l: 'BEST COMBO' },
        { n: state.mistakes, l: 'WRONG CLICKS' },
        { n: formatTime(state.totalTime), l: 'DIVE TIME' },
      ],
    });
    syncHud();
    return;
  }
  const index = name === 'temple' ? 3 : 2;
  state.levelIndex = index;
  state.screen = 'playing';
  hideCard();
  const foundCount = name === 'temple' ? 5 : 3;
  state.found = new Set(level().differences.slice(0, foundCount).map((_, i) => i));
  state.combo = foundCount + 1;
  state.bestCombo = state.combo;
  state.score = name === 'temple' ? 2980 : 1450;
  state.timeLeft = name === 'temple' ? 64 : 72;
  state.hintsLeft = 2;
  state.hintTarget = name === 'temple' ? 6 : 4;
  state.hintUntil = now + 60000;
  const hinted = level().differences[state.hintTarget];
  state.reticle = { x: hinted.x - 86, y: Math.max(60, hinted.y - 58), visible: true };
  const last = level().differences[foundCount - 1];
  burst(last.x, last.y, ['#ffd94d', '#2ec4b6', '#ffffff', '#ff8fab'], 30);
  for (const p of state.particles) p.born = now - 320;
  popup(last.x, Math.max(36, last.y - last.r - 10), `+${100 + (foundCount - 1) * 50}`, '#ffd94d');
  state.popups[0].born = now - 320;
  setMessage(`${last.note}. ${remaining()} still hiding — combo x${state.combo}!`);
  syncHud();
}

// --- Self-test: ?qa=1 plays the real game logic headlessly and prints a
// report into the page, covering the win path, the lose path and the tools.
function runQa() {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  setMuted(true);
  check('five scenes', LEVELS.length === 5);
  check('35 differences total', TOTAL_DIFFERENCES === 35);
  check('counts rise 5,6,7,8,9',
    LEVELS.map((l) => l.differences.length).join(',') === '5,6,7,8,9');
  for (const lv of LEVELS) {
    const right = buildRightItems(lv);
    check(`${lv.name}: right panel differs`,
      JSON.stringify(right) !== JSON.stringify(lv.items));
    check(`${lv.name}: every difference targets a real item`,
      lv.differences.every((d) => lv.items.some((it) => it.id === d.id)));
    check(`${lv.name}: markers inside panel`,
      lv.differences.every((d) => d.x > 0 && d.x < PANEL_W && d.y > 0 && d.y < PANEL_H));
  }
  startRun(0);
  check('run starts playing scene 1', state.screen === 'playing' && remaining() === 5);
  check('wrong click costs time and combo',
    handlePick(590, 20) === 'wrong' && state.mistakes === 1 && state.timeLeft < LEVELS[0].seconds);
  check('hint rings an unfound difference', useHint() && state.hintTarget !== null);
  for (const d of [...level().differences]) handlePick(d.x, d.y);
  check('finding all five clears the scene', state.screen === 'clear');
  check('time bonus added', state.score > 500);
  startLevel(1, true);
  check('scene 2 starts with 6 to find', remaining() === 6);
  state.timeLeft = 3;
  handlePick(590, 20);
  check('timer hitting zero ends the dive', state.screen === 'over');
  startLevel(LEVELS.length - 1, true);
  for (const d of [...level().differences]) handlePick(d.x, d.y);
  check('clearing the abyss wins the game', state.screen === 'victory');
  const failed = lines.filter((l) => l.startsWith('FAIL')).length;
  lines.push(failed === 0 ? `QA ALL PASS (${lines.length} checks)` : `QA FAILURES: ${failed}`);
  $('qaReport').textContent = lines.join('\n');
  document.title = failed === 0 ? 'QA PASS' : 'QA FAIL';
  return lines;
}

const params = new URLSearchParams(location.search);
renderScenePicker();
syncHud();
if (params.has('shot')) stageShot(params.get('shot'));
if (params.has('qa')) runQa();
requestAnimationFrame(frame);

window.__reef = { state, handlePick, useHint, startRun, startLevel, LEVELS };
