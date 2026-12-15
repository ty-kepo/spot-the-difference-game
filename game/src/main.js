// Twin Lanterns — spot the difference.
// Two near-identical pictures, a handful of quiet changes. Click a change
// on either picture to ring it on both. Find them all before the lanterns
// burn down; wrong clicks cost time, hints cost score.
import { LEVELS, PW, PH } from './scenes.js';
import { sfx } from './audio.js';

const W = 1280, H = 800;
const PANEL_Y = 186;
const LEFT_X = 42, RIGHT_X = W - 42 - PW;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const S = {
  mode: 'title',           // title | play | clear | win | lose
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  paused: false,
  hint: null,              // {id, until}
  ripples: [],             // {x, y, t, ok}
  toast: null,             // {text, until}
  shake: 0,
  startedAt: 0,
  totalTime: 0,
};

function level() { return LEVELS[S.level]; }
function remaining() { return level().diffs.length - S.found.size; }

function startLevel(i) {
  S.level = i;
  S.found = new Set();
  S.streak = 0;
  S.hintsLeft = 3;
  S.hint = null;
  S.ripples = [];
  S.timeLeft = level().time;
  S.paused = false;
  S.mode = 'play';
  toast(`${level().name} — find ${level().diffs.length} differences`);
}
function startGame() {
  S.score = 0; S.mistakes = 0; S.bestStreak = 0; S.totalTime = 0;
  startLevel(0);
}
function toast(text, secs = 2.6) {
  S.toast = { text, until: performance.now() + secs * 1000 };
}

// ------------------------------------------------------------- input
function panelAt(mx, my) {
  if (my < PANEL_Y || my > PANEL_Y + PH) return null;
  if (mx >= LEFT_X && mx <= LEFT_X + PW) return { side: 'left', x: mx - LEFT_X, y: my - PANEL_Y };
  if (mx >= RIGHT_X && mx <= RIGHT_X + PW) return { side: 'right', x: mx - RIGHT_X, y: my - PANEL_Y };
  return null;
}

function guess(mx, my) {
  const p = panelAt(mx, my);
  if (!p || S.mode !== 'play' || S.paused) return;
  const hit = level().diffs.find(df =>
    !S.found.has(df.id) && Math.hypot(df.x - p.x, df.y - p.y) <= df.r + 6);
  if (hit) {
    S.found.add(hit.id);
    S.streak += 1;
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gained = 100 + Math.min(S.streak - 1, 8) * 25;
    S.score += gained;
    if (S.hint && S.hint.id === hit.id) S.hint = null;
    S.ripples.push({ x: hit.x, y: hit.y, t: performance.now(), ok: true });
    sfx.found(S.streak);
    toast(`✓ ${hit.label}  (+${gained})`);
    if (remaining() === 0) levelCleared();
  } else {
    S.streak = 0;
    S.mistakes += 1;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.shake = performance.now();
    S.ripples.push({ x: p.x, y: p.y, t: performance.now(), ok: false, side: p.side });
    sfx.miss();
    toast('✗ Not there — 5 seconds lost', 1.6);
  }
}

function levelCleared() {
  const bonus = Math.round(S.timeLeft) * 5;
  S.score += bonus;
  S.totalTime += level().time - S.timeLeft;
  if (S.level === LEVELS.length - 1) {
    S.mode = 'win'; sfx.win();
  } else {
    S.mode = 'clear'; sfx.levelClear();
  }
  S.clearBonus = bonus;
}

function useHint() {
  if (S.mode !== 'play' || S.paused || S.hintsLeft <= 0) return;
  const left = level().diffs.filter(df => !S.found.has(df.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  S.hintsLeft -= 1;
  S.score = Math.max(0, S.score - 50);
  S.hint = { id: pick.id, until: performance.now() + 2600 };
  sfx.hint();
  toast('💡 Look inside the glowing ring (−50)', 2);
}

const buttons = [
  { id: 'hint', label: '💡 Hint (H)', x: 42, y: 712, w: 170, h: 52 },
  { id: 'pause', label: '⏸ Pause (P)', x: 228, y: 712, w: 180, h: 52 },
  { id: 'restart', label: '↻ Restart (R)', x: 424, y: 712, w: 190, h: 52 },
  { id: 'mute', label: '🔊 Sound (M)', x: 1068, y: 712, w: 170, h: 52 },
];

canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (W / r.width);
  const my = (e.clientY - r.top) * (H / r.height);
  if (S.mode === 'title') { sfx.click(); startGame(); return; }
  if (S.mode === 'clear') { sfx.click(); startLevel(S.level + 1); return; }
  if (S.mode === 'win' || S.mode === 'lose') { sfx.click(); startGame(); return; }
  for (const b of buttons) {
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'pause') { S.paused = !S.paused; sfx.click(); }
      if (b.id === 'restart') { sfx.click(); startLevel(S.level); }
      if (b.id === 'mute') { sfx.toggleMute(); sfx.click(); }
      return;
    }
  }
  guess(mx, my);
});

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (S.mode === 'title' && (k === ' ' || k === 'enter')) { startGame(); return; }
  if (S.mode === 'clear' && (k === ' ' || k === 'enter')) { startLevel(S.level + 1); return; }
  if ((S.mode === 'win' || S.mode === 'lose') && (k === ' ' || k === 'enter')) { startGame(); return; }
  if (k === 'h') useHint();
  if (k === 'p') S.paused = !S.paused;
  if (k === 'r' && S.mode === 'play') startLevel(S.level);
  if (k === 'm') sfx.toggleMute();
});

// ------------------------------------------------------------- drawing
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPanel(x, changed) {
  ctx.save();
  rr(x - 6, PANEL_Y - 6, PW + 12, PH + 12, 14);
  ctx.fillStyle = '#241b3d'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); rr(x, PANEL_Y, PW, PH, 9); ctx.clip();
  ctx.translate(x, PANEL_Y);
  const set = changed ? new Set(level().diffs.map(d => d.id)) : new Set();
  level().paint(ctx, set);
  // found markers ring both pictures
  for (const df of level().diffs) {
    if (!S.found.has(df.id)) continue;
    ctx.strokeStyle = '#37e08b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(df.x, df.y, df.r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(55,224,139,.35)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(df.x, df.y, df.r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#37e08b';
    ctx.beginPath(); ctx.arc(df.x + df.r * 0.72, df.y - df.r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
    text('✓', df.x + df.r * 0.72, df.y - df.r * 0.72 + 1, 14, '#0d2b1a');
  }
  // hint ring pulses on both pictures
  if (S.hint && performance.now() < S.hint.until) {
    const df = level().diffs.find(d => d.id === S.hint.id);
    const pulse = 1 + 0.12 * Math.sin(performance.now() / 130);
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(df.x, df.y, (df.r + 16) * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawHeader() {
  text('🏮 Twin Lanterns', 42, 52, 40, '#ffd97a', 'left', 800);
  text('spot the difference', 44, 92, 19, '#b9a8e0', 'left', 600);
  const lv = level();
  text(`Level ${S.level + 1} / ${LEVELS.length} · ${lv.name}`, W / 2, 46, 24, '#f4ead2');
  // remaining counter — big and unmissable
  rr(W / 2 - 190, 74, 380, 62, 31);
  ctx.fillStyle = remaining() ? '#3a2a5e' : '#1d5e3a'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,122,.65)'; ctx.lineWidth = 2; ctx.stroke();
  text(remaining()
    ? `🔍 ${remaining()} difference${remaining() === 1 ? '' : 's'} left`
    : '🎉 All found!', W / 2, 106, 30, '#ffffff', 'center', 800);
  // found pips
  const total = lv.diffs.length, pipW = 26;
  const x0 = W / 2 - ((total - 1) * pipW) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(x0 + i * pipW, 158, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < S.found.size ? '#37e08b' : 'rgba(255,255,255,.22)';
    ctx.fill();
  }
  // timer lantern bar
  const frac = Math.max(0, S.timeLeft / lv.time);
  rr(W - 342, 30, 300, 26, 13);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
  rr(W - 342, 30, 300 * frac, 26, 13);
  ctx.fillStyle = frac < 0.22 ? '#e2483d' : frac < 0.45 ? '#f28c28' : '#ffb347';
  ctx.fill();
  const mm = Math.floor(S.timeLeft / 60), ss = Math.floor(S.timeLeft % 60);
  text(`⏳ ${mm}:${String(ss).padStart(2, '0')}`, W - 192, 84, 26,
    frac < 0.22 ? '#ff8a7a' : '#f4ead2', 'center', 800);
  text(`Score ${S.score}`, W - 192, 118, 22, '#ffd97a');
  if (S.streak >= 2) text(`🔥 streak ×${S.streak}`, W - 192, 148, 19, '#ffab7a');
}

function drawFooter() {
  for (const b of buttons) {
    rr(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = '#2c2150'; ctx.fill();
    ctx.strokeStyle = 'rgba(185,168,224,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    const label = b.id === 'hint' ? `💡 Hint ×${S.hintsLeft} (H)`
      : b.id === 'pause' ? (S.paused ? '▶ Resume (P)' : '⏸ Pause (P)')
      : b.id === 'mute' ? (sfx.muted ? '🔇 Muted (M)' : '🔊 Sound (M)')
      : b.label;
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 20, '#e8defc');
  }
  text('Click a difference on either picture', 838, 738, 19, '#8f7fc0');
}

function overlay(title, lines, prompt) {
  ctx.fillStyle = 'rgba(16,11,32,.78)'; ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 400, 190, 800, 420, 24);
  ctx.fillStyle = '#241b3d'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,86,.7)'; ctx.lineWidth = 2.5; ctx.stroke();
  text(title, W / 2, 262, 52, '#ffd97a', 'center', 800);
  lines.forEach((ln, i) => text(ln, W / 2, 338 + i * 42, 25, '#e8defc', 'center', 600));
  const pulse = 0.75 + 0.25 * Math.sin(performance.now() / 320);
  ctx.globalAlpha = pulse;
  text(prompt, W / 2, 548, 27, '#37e08b', 'center', 800);
  ctx.globalAlpha = 1;
}

function draw() {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1d1533'); bg.addColorStop(1, '#120d24');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const shakeAge = performance.now() - S.shake;
  ctx.save();
  if (shakeAge < 260) ctx.translate(Math.sin(shakeAge / 22) * 5 * (1 - shakeAge / 260), 0);
  drawPanel(LEFT_X, false);
  drawPanel(RIGHT_X, true);
  ctx.restore();

  drawHeader();
  drawFooter();

  // ripples
  const now = performance.now();
  S.ripples = S.ripples.filter(r => now - r.t < 620);
  for (const r of S.ripples) {
    const age = (now - r.t) / 620;
    for (const px of r.ok ? [LEFT_X, RIGHT_X] : [r.side === 'left' ? LEFT_X : RIGHT_X]) {
      ctx.strokeStyle = r.ok
        ? `rgba(55,224,139,${1 - age})` : `rgba(226,72,61,${1 - age})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px + r.x, PANEL_Y + r.y, 14 + age * 46, 0, Math.PI * 2);
      ctx.stroke();
      if (!r.ok) text('✗', px + r.x, PANEL_Y + r.y, 30, `rgba(255,120,105,${1 - age})`);
    }
  }

  if (S.toast && now < S.toast.until && S.mode === 'play') {
    ctx.font = '700 23px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(S.toast.text).width + 48;
    rr(W / 2 - w / 2, 636, w, 48, 24);
    ctx.fillStyle = 'rgba(28,20,52,.92)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,122,.55)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(S.toast.text, W / 2, 661, 23, '#fff3d6');
  }

  if (S.paused && S.mode === 'play')
    overlay('⏸ Paused', ['The lanterns wait for you.'], 'Press P or click Resume');
  if (S.mode === 'title')
    overlay('🏮 Twin Lanterns', [
      'Two pictures, almost the same. A few quiet things changed.',
      'Click each difference — on either picture — to ring it on both.',
      '3 scenes · 27 differences · wrong clicks cost 5 seconds',
      'Hints glow, streaks pay bonus. Beat the lantern clock!',
    ], 'Click or press Space to play');
  if (S.mode === 'clear')
    overlay(`🎉 ${level().name} clear!`, [
      `Time bonus +${S.clearBonus} · Score ${S.score}`,
      `Next: ${LEVELS[S.level + 1].name} — ${LEVELS[S.level + 1].diffs.length} differences`,
    ], 'Click or press Space for the next scene');
  if (S.mode === 'win')
    overlay('🏆 Every lantern lit!', [
      `Final score ${S.score}`,
      `Best streak ×${S.bestStreak} · Mistakes ${S.mistakes}`,
      'You found all 27 differences. Sharp eyes!',
    ], 'Click or press Space to play again');
  if (S.mode === 'lose')
    overlay('🕯 The lanterns went out', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      `Score ${S.score}`,
    ], 'Click or press Space to try again');
}

// ------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (S.mode === 'play' && !S.paused && !shot) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) {
      S.timeLeft = 0;
      S.mode = 'lose';
      sfx.lose();
    }
  }
  draw();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- shot modes
// ?shot=cover|play|win stages a real mid-game frame for screenshots.
if (shot === 'cover') {
  startGame();
  for (const id of ['moon', 'sail', 'boatlantern']) S.found.add(id);
  S.score = 350; S.streak = 3; S.timeLeft = 118;
  S.toast = null;
} else if (shot === 'play') {
  startGame();
  S.level = 1; S.found = new Set(['attic', 'sign', 'pot', 'basket']);
  S.score = 920; S.streak = 4; S.timeLeft = 96; S.hintsLeft = 2;
  S.hint = { id: 'bunting', until: performance.now() + 999999 };
  S.toast = null;
} else if (shot === 'win') {
  startGame();
  S.level = 2;
  S.found = new Set(LEVELS[2].diffs.map(d => d.id));
  S.score = 2840; S.bestStreak = 9; S.mistakes = 2; S.timeLeft = 64;
  S.mode = 'win'; S.toast = null;
} else {
  S.timeLeft = LEVELS[0].time;
}
requestAnimationFrame(frame);
