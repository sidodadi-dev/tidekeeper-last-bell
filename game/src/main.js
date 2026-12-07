// Tidekeeper — orchestration: the game loop, walking, clicks, inventory strip,
// dialogue panel, toast, title/win screens and the tide clock.

import { freshState, ITEMS, combineItems, useItemOn, activateHotspot, followDialogue } from './state.js';
import { paintScene, paintHotspotOverlays, hotspotsFor, spawnParticles, GROUND_Y } from './scenes.js';
import { SoundEngine } from './audio.js';
import { toCanvasCoords, hotspotAt, CANVAS_W } from './input.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const hudClock = document.getElementById('hud-clock');
const hudSteps = document.getElementById('hud-steps');
const dialogueEl = document.getElementById('dialogue');
const dlgSpeaker = document.getElementById('dlg-speaker');
const dlgText = document.getElementById('dlg-text');
const dlgChoices = document.getElementById('dlg-choices');
const toastEl = document.getElementById('toast');
const invSlots = document.getElementById('inv-slots');
const titleScreen = document.getElementById('title-screen');
const winScreen = document.getElementById('win-screen');
const winStats = document.getElementById('win-stats');
const winText = document.getElementById('win-text');

let state = freshState();
const sound = new SoundEngine();
let hovered = null;
let pendingAction = null; // { hotspotId, itemId } — runs when Mira arrives.
let lastFrame = performance.now();

const CLOCK_LABEL = { dusk: 'Senja · 17:40', night: 'Malam · 21:15', dawn: 'Fajar · 05:50' };

function setStatus(text) {
  statusEl.textContent = text;
}

function showToast(text) {
  state.toast = text;
  state.toastUntil = performance.now() + 3600;
  toastEl.textContent = text;
  toastEl.classList.remove('hidden');
}

function hideToast() {
  toastEl.classList.add('hidden');
  state.toast = '';
}

function renderInventory() {
  invSlots.innerHTML = '';
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    const itemId = state.inventory[i];
    if (itemId) {
      const item = ITEMS[itemId];
      slot.innerHTML = `<span class="glyph">${item.glyph}</span><span class="name">${item.name}</span>`;
      slot.title = item.desc;
      if (state.selected === itemId) slot.classList.add('selected');
      slot.addEventListener('click', () => onInventoryClick(itemId));
    } else {
      slot.classList.add('empty');
      slot.innerHTML = '<span class="glyph">·</span>';
    }
    invSlots.appendChild(slot);
  }
}

function onInventoryClick(itemId) {
  sound.play('click');
  if (state.selected && state.selected !== itemId) {
    const made = combineItems(state.selected, itemId);
    if (made) {
      state.inventory = state.inventory.filter((i) => i !== state.selected && i !== itemId);
      state.inventory.push(made);
      state.selected = null;
      state.steps++;
      sound.play('gear');
      showToast(`Digabungkan: ${ITEMS[made].name}! (${ITEMS[made].desc})`);
      setStatus(`Digabungkan menjadi ${ITEMS[made].name}.`);
      renderInventory();
      updateHud();
      return;
    }
    showToast('Benda itu tidak bisa digabungkan.');
    state.selected = itemId;
    renderInventory();
    return;
  }
  state.selected = state.selected === itemId ? null : itemId;
  if (state.selected) setStatus(`${ITEMS[itemId].name} dipilih. Klik hotspot untuk memakainya.`);
  renderInventory();
}

function showDialogue(dlg) {
  state.dialogue = dlg;
  dlgSpeaker.textContent = dlg.speaker;
  dlgText.textContent = dlg.text;
  dlgChoices.innerHTML = '';
  if (dlg.choices) {
    for (const choice of dlg.choices) {
      const btn = document.createElement('button');
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        sound.play('click');
        state.steps++;
        const next = followDialogue(state, choice.next);
        if (next) showDialogue(next);
        else closeDialogue();
        renderInventory();
        updateHud();
      });
      dlgChoices.appendChild(btn);
    }
  } else {
    const btn = document.createElement('button');
    btn.textContent = 'Tutup';
    btn.addEventListener('click', () => { sound.play('click'); closeDialogue(); });
    dlgChoices.appendChild(btn);
  }
  dialogueEl.classList.remove('hidden');
}

function closeDialogue() {
  state.dialogue = null;
  dialogueEl.classList.add('hidden');
}

function updateHud() {
  hudClock.textContent = CLOCK_LABEL[state.phase];
  hudSteps.textContent = `Langkah: ${state.steps}`;
}

function finishWin() {
  state.won = true;
  state.elapsedMs = performance.now() - state.startTime;
  const secs = Math.round(state.elapsedMs / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  winStats.textContent = `Diselesaikan dalam ${mm}:${ss} · ${state.steps} langkah · ${state.inventory.length} benda tersisa di tas.`;
  winText.textContent = 'Lonceng berdentang tiga kali. Lentera menyala, jarum jam berdetak, dan air pasang berbalik tepat sebelum mencapai ambang pintu. Fajar naik di atas Marrow Harbor — pelabuhan selamat, berkat Mira.';
  spawnParticles(state, 'spark', 640, 300, 40);
  winScreen.classList.remove('hidden');
  setStatus('Menang! Lonceng berbunyi dan fajar naik di Marrow Harbor.');
}

function runOutcome(outcome) {
  if (!outcome) return;
  if (outcome.sound) sound.play(outcome.sound);
  if (outcome.toast) showToast(outcome.toast);
  if (outcome.dialogue) showDialogue(outcome.dialogue);
  if (outcome.give) spawnParticles(state, 'spark', state.mira.x, 480, 14);
  if (outcome.scene) {
    state.scene = outcome.scene;
    state.mira.x = 640;
    state.mira.targetX = 640;
  }
  if (outcome.phase) updateHud();
  if (outcome.win) finishWin();
  renderInventory();
  updateHud();
}

function doHotspotAction(hotspotId) {
  state.steps++;
  const outcome = state.selected
    ? useItemOn(state, state.selected, hotspotId)
    : activateHotspot(state, hotspotId);
  if (outcome && outcome.ok === false) {
    sound.play('click');
    showToast(outcome.text);
    updateHud();
    return;
  }
  state.selected = null;
  runOutcome(outcome);
}

function onCanvasClick(clientX, clientY) {
  if (!state.started || state.won || state.dialogue) return;
  const { x, y } = toCanvasCoords(canvas, clientX, clientY);
  const spots = hotspotsFor(state.scene, state);
  const spot = hotspotAt(spots, x, y);
  if (spot) {
    // Mira walks to the hotspot, then uses it — walking and using answer at once.
    state.mira.targetX = Math.max(60, Math.min(CANVAS_W - 60, spot.x + spot.w / 2));
    state.mira.facing = state.mira.targetX >= state.mira.x ? 1 : -1;
    pendingAction = { hotspotId: spot.id, itemId: state.selected };
    sound.play('step');
    return;
  }
  // Walk to open ground.
  if (y > GROUND_Y[state.scene] - 140) {
    state.mira.targetX = Math.max(40, Math.min(CANVAS_W - 40, x));
    state.mira.facing = state.mira.targetX >= state.mira.x ? 1 : -1;
    pendingAction = null;
    sound.play('step');
  }
}

canvas.addEventListener('click', (e) => onCanvasClick(e.clientX, e.clientY));

canvas.addEventListener('mousemove', (e) => {
  if (!state.started || state.won) return;
  const { x, y } = toCanvasCoords(canvas, e.clientX, e.clientY);
  const spots = hotspotsFor(state.scene, state);
  const spot = hotspotAt(spots, x, y);
  hovered = spot;
  canvas.style.cursor = spot ? 'pointer' : 'default';
  if (spot) canvas.title = spot.label;
});

canvas.addEventListener('mouseleave', () => { hovered = null; });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.dialogue) closeDialogue();
  if (/^[1-6]$/.test(e.key)) {
    const itemId = state.inventory[Number(e.key) - 1];
    if (itemId) onInventoryClick(itemId);
  }
});

document.getElementById('btn-start').addEventListener('click', () => {
  sound.ensure();
  sound.play('bell');
  state.started = true;
  state.startTime = performance.now();
  titleScreen.classList.add('hidden');
  showToast('Senja di Marrow Harbor. Air pasang naik — bicaralah dengan Tomas di dermaga.');
  setStatus('Petualangan dimulai. Bicaralah dengan Tomas di dermaga.');
});

document.getElementById('btn-again').addEventListener('click', () => {
  sound.play('click');
  const keep = state.elapsedMs;
  state = freshState();
  state.started = true;
  state.startTime = performance.now();
  winScreen.classList.add('hidden');
  closeDialogue();
  hideToast();
  renderInventory();
  updateHud();
  showToast('Fajar baru, pasang baru. Sekali lagi, Mira!');
  setStatus('Permainan dimulai lagi.');
  void keep;
});

// ---------------------------------------------------------------- game loop

function update(dt) {
  const m = state.mira;
  const dx = m.targetX - m.x;
  if (Math.abs(dx) > 4) {
    m.walking = true;
    const step = Math.sign(dx) * 420 * (dt / 1000);
    m.x += Math.abs(step) >= Math.abs(dx) ? dx : step;
    m.facing = dx > 0 ? 1 : -1;
  } else {
    m.walking = false;
    m.x = m.targetX;
    if (pendingAction) {
      const action = pendingAction;
      pendingAction = null;
      doHotspotAction(action.hotspotId);
    }
  }
  state.gearAngle += dt * 0.001;
  if (state.toast && performance.now() > state.toastUntil) hideToast();
}

function frame(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  if (state.started && !state.won) update(dt);
  paintScene(ctx, state, now);
  if (state.started && !state.won) paintHotspotOverlays(ctx, state, hovered);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  // Screenshot mode: a fixed, deterministic state for real renders.
  state.started = true;
  state.startTime = performance.now() - 1000;
  titleScreen.classList.add('hidden');
  applyShotPreset(state, shot);
  renderInventory();
  updateHud();
  if (state.dialogue) showDialogue(state.dialogue);
} else {
  renderInventory();
  updateHud();
}

// Test/driver hook: the same input path the player uses, exposed for automation.
window.__tidekeeper = {
  state: () => state,
  clickCanvas: (x, y) => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / CANVAS_W, rect.height / 720);
    const ox = (rect.width - CANVAS_W * scale) / 2;
    const oy = (rect.height - 720 * scale) / 2;
    onCanvasClick(rect.left + ox + x * scale, rect.top + oy + y * scale);
  },
  hotspots: () => hotspotsFor(state.scene, state),
  start: () => document.getElementById('btn-start').click(),
};

requestAnimationFrame(frame);
