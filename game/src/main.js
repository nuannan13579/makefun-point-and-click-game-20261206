// main.js — boots the game: loop, dialogue box, toasts, win step, screenshot presets.
// One clear job: wire state + scene + input + puzzles together and run the frame loop.

import { FLAGS, freshState, hasFlag, progress, setFlag } from './state.js';
import { drawScene } from './scene.js';
import { drawInventory } from './inventory.js';
import { makeDialogue, pumpDialogue, tickDialogue, pokeDialogue, dialogueText, dialogueSpeaker, OPENING_LINES } from './dialogue.js';
import { makeInput, onClick, onHover, onKey } from './input.js';
import { useHotspot, lightBeacon, visibleHotspots } from './puzzles.js';
import { playClick, playPickup, playLamp, playWin, playMeow } from './audio.js';

const W = 1280;
const H = 800;

const state = freshState();
const dialogueBox = makeDialogue();
const input = makeInput();
let canvas;
let ctx;
let last = 0;
let toastUntil = 0;

OPENING_LINES.forEach((l) => state.dialogue.push(l));

function start() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  applyShotPreset();
  canvas.addEventListener('pointermove', (e) => onHover(state, canvas, e));
  canvas.addEventListener('click', (e) => {
    if (hasFlag(state, FLAGS.ENDED)) {
      resetGame();
      return;
    }
    const what = onClick(state, input, canvas, e, () => {
      if (pokeDialogue(state, dialogueBox)) playClick();
    });
    if (what === 'walk-to' || what === 'walk') playClick();
    if (what === 'inventory') playClick();
  });
  window.addEventListener('keydown', (e) => {
    onKey(state, input, e, { restart: resetGame });
  });
  // A debug handle for headless play-testing: read state, click hotspots, force shots.
  window.__game = {
    state,
    useHotspot: (id) => resolveHotspot(id),
    shot: (name) => applyShot(name),
    reset: resetGame,
    hotspots: () => visibleHotspots(state).map((h) => h.id),
  };
  requestAnimationFrame(frame);
}

function resetGame() {
  const keep = state.startTime;
  const fresh = freshState();
  Object.assign(state, fresh);
  state.startTime = keep;
  dialogueBox.current = null;
  dialogueBox.done = true;
  input.pending = null;
  OPENING_LINES.forEach((l) => state.dialogue.push(l));
  toastUntil = 0;
}

function frame(ts) {
  const dt = Math.min(50, ts - (last || ts));
  last = ts;
  step(dt);
  render(ts);
  requestAnimationFrame(frame);
}

function step(dt) {
  // walk toward the target; on arrival, act on the pending hotspot
  const h = state.hero;
  if (h.walking) {
    const dx = h.targetX - h.x;
    const speed = 0.32 * dt;
    if (Math.abs(dx) <= speed) {
      h.x = h.targetX;
      h.walking = false;
      if (input.pending && input.pending.hotspot) {
        resolveHotspot(input.pending.hotspot);
        input.pending = null;
      } else {
        input.pending = null;
      }
    } else {
      h.x += Math.sign(dx) * speed;
      h.face = Math.sign(dx);
    }
  }
  tickDialogue(dialogueBox, dt);
  pumpDialogue(state, dialogueBox);
  if (state.toast && Date.now() > toastUntil) state.toast = '';
}

function resolveHotspot(id) {
  // The door takes two visits: the first click with the key unlocks it, and a
  // later click on the open door climbs to the beacon. Capture the state
  // before the use, so one click cannot do both at once.
  const wasUnlocked = id === 'door' && hasFlag(state, FLAGS.DOOR_UNLOCKED);
  const toast = useHotspot(state, id);
  if (toast) {
    state.toast = toast;
    toastUntil = Date.now() + 4000;
  }
  if (id === 'lamp' && hasFlag(state, FLAGS.LAMP_LIT)) playLamp();
  else if (id === 'cat') playMeow();
  else if (id === 'door' && wasUnlocked) {
    // walking through the open door lights the beacon: the ending
    if (lightBeacon(state)) playWin();
  } else playPickup();
  return toast;
}

function render(t) {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, state, t);
  drawDialogueBox(ctx);
  drawInventory(ctx, state);
  drawTitlePlaque(ctx);
  if (state.toast) {
    ctx.fillStyle = 'rgba(20,12,4,0.85)';
    ctx.font = 'italic 15px Georgia, serif';
    const w = ctx.measureText(state.toast).width + 24;
    ctx.fillRect(640 - w / 2, 100, w, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, 640, 118);
    ctx.textAlign = 'left';
  }
}

function drawDialogueBox(ctx) {
  if (!dialogueBox.current) return;
  const x = 140;
  const y = 596;
  const w = 1000;
  const h = 92;
  ctx.fillStyle = 'rgba(16,10,4,0.92)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.stroke();
  // speaker portrait chip
  ctx.fillStyle = dialogueSpeaker(dialogueBox) === 'Barnaby' ? '#3a3a3a' : dialogueSpeaker(dialogueBox) === 'Radio' ? '#5a3a1e' : '#1f5a5a';
  ctx.beginPath();
  ctx.arc(x + 34, y + 30, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(dialogueSpeaker(dialogueBox).slice(0, 8), x + 34, y + 34);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, dialogueText(dialogueBox), x + 66, y + 30, w - 90, 24);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText(dialogueBox.done ? 'click to continue ▸' : '…', x + w - 130, y + h - 12);
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawTitlePlaque(ctx) {
  ctx.fillStyle = 'rgba(16,10,4,0.6)';
  ctx.fillRect(24, 24, 330, 62);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, 330, 62);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText("The Keeper's Last Night", 36, 50);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('a point-and-click tale · Gull Rock lighthouse', 36, 72);
  // the night's work, as five small lamps: oil, matches, light, key, door
  const done = progress(state);
  const labels = ['oil', 'matches', 'light', 'key', 'door'];
  labels.forEach((label, i) => {
    const cx = 380 + i * 30;
    const litStep = i < done;
    ctx.fillStyle = litStep ? '#ffb347' : 'rgba(120,100,70,0.5)';
    ctx.beginPath();
    ctx.arc(cx, 55, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = litStep ? '#ffe9a8' : '#5a4a30';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, 55, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = litStep ? '#ffe9a8' : '#8a7a5a';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, 76);
    ctx.textAlign = 'left';
  });
}

// --- screenshot presets: #shot=cover|start|puzzle|ending sets up a real game state
// so the maker can photograph each beat. These are ordinary states, reached by play.
function applyShotPreset() {
  const m = location.hash.match(/shot=(\w+)/);
  if (m) applyShot(m[1]);
}

function applyShot(name) {
  // Screenshot presets hold one line still: clear the queue so the pump cannot
  // swap the line out mid-frame, then set the box to its finished text.
  state.dialogue.length = 0;
  if (name === 'cover') {
    // mid-game, lamp lit: dialogue, two inventory objects, hotspots glowing
    setFlag(state, FLAGS.OIL_TAKEN);
    setFlag(state, FLAGS.MATCHES_TAKEN);
    setFlag(state, FLAGS.LAMP_OILED);
    setFlag(state, FLAGS.LAMP_LIT);
    setFlag(state, FLAGS.CAT_PET);
    setFlag(state, 'letterTaken');
    state.inventory.push(
      { id: 'key', name: 'Brass Key', color: '#e8c25a', blurb: '' },
      { id: 'letter', name: "Keeper's Letter", color: '#e8dcc0', blurb: '' },
    );
    setFlag(state, FLAGS.KEY_TAKEN);
    state.hero.x = 560;
    state.hero.targetX = 560;
    state.hover = 'lamp';
    dialogueBox.current = { speaker: 'Mara', text: 'There it is — light! The whole room wakes up. Something glints inside the desk drawer…' };
    dialogueBox.shown = dialogueBox.current.text.length;
    dialogueBox.done = true;
    state.toast = 'The lamp flares to life!';
    toastUntil = Date.now() + 60000;
  } else if (name === 'puzzle') {
    // oiled lamp, matches in hand, about to strike the light
    setFlag(state, FLAGS.OIL_TAKEN);
    setFlag(state, FLAGS.MATCHES_TAKEN);
    setFlag(state, FLAGS.LAMP_OILED);
    state.inventory.push(
      { id: 'matches', name: 'Matches', color: '#d84a2a', blurb: '' },
    );
    state.selectedItem = 'matches';
    state.hero.x = 470;
    state.hero.targetX = 470;
    state.hover = 'lamp';
    dialogueBox.current = { speaker: 'Mara', text: 'Oiled and waiting. One match and this room stops being a cave.' };
    dialogueBox.shown = dialogueBox.current.text.length;
    dialogueBox.done = true;
    state.toast = 'Holding the Matches — click the lamp to strike it.';
    toastUntil = Date.now() + 60000;
  } else if (name === 'ending') {
    setFlag(state, FLAGS.OIL_TAKEN);
    setFlag(state, FLAGS.MATCHES_TAKEN);
    setFlag(state, FLAGS.LAMP_OILED);
    setFlag(state, FLAGS.LAMP_LIT);
    setFlag(state, FLAGS.KEY_TAKEN);
    setFlag(state, FLAGS.DOOR_UNLOCKED);
    setFlag(state, FLAGS.BEACON_LIT);
    setFlag(state, FLAGS.ENDED);
    state.moves = 9;
    state.hero.x = 1136;
    state.hero.targetX = 1136;
    dialogueBox.current = null;
  } else {
    // 'start' or anything else: the opening, as a new player sees it
    state.hero.x = 300;
    state.hero.targetX = 300;
    dialogueBox.current = { speaker: 'Mara', text: OPENING_LINES[0].text };
    dialogueBox.shown = dialogueBox.current.text.length;
    dialogueBox.done = true;
  }
}

start();
