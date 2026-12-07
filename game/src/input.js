// input.js — mouse and keyboard: hover, walk-to clicks, hotspot cycling, hints.
// One clear job: turn pointer and key events into game actions (walk, use, select).

import { FLAGS, hasFlag } from './state.js';
import { hotspotAt, visibleHotspots } from './puzzles.js';
import { inventoryHit } from './inventory.js';

export function makeInput() {
  return { pending: null }; // {x, y, hotspot} — Mara walks here, then acts
}

// Where the mouse is, in canvas pixels, from a pointer event on the canvas.
export function eventPoint(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}

export function onHover(state, canvas, e) {
  const p = eventPoint(canvas, e);
  if (p.y >= 700) {
    state.hover = null;
    return;
  }
  const h = hotspotAt(state, p.x, p.y);
  state.hover = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
}

// A click: inventory first, then the dialogue box, then the world.
export function onClick(state, input, canvas, e, onDialogue) {
  const p = eventPoint(canvas, e);
  // dialogue box occupies y 596..692 across the middle; a click there hurries it.
  if (p.y >= 596 && p.y < 700 && p.x >= 140 && p.x <= 1140) {
    return onDialogue();
  }
  if (p.y >= 700) {
    const id = inventoryHit(state, p.x, p.y);
    if (id) {
      state.selectedItem = state.selectedItem === id ? null : id;
      state.toast = state.selectedItem ? `Holding the ${id}. Click something in the room to use it.` : '';
    }
    return 'inventory';
  }
  const h = hotspotAt(state, p.x, p.y);
  if (h) {
    input.pending = { x: h.x, y: 540, hotspot: h.id };
    state.hero.targetX = clamp(h.x, 90, 1190);
    state.hero.walking = true;
    state.focusIndex = -1;
    return 'walk-to';
  }
  // empty floor: just walk there.
  input.pending = { x: p.x, y: 540, hotspot: null };
  state.hero.targetX = clamp(p.x, 90, 1190);
  state.hero.walking = true;
  state.selectedItem = null;
  return 'walk';
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// Keyboard: Tab cycles hotspots, Enter walks to the focused one, Esc drops the item,
// H hints at the next thing to do, R restarts after the ending.
export function onKey(state, input, e, actions) {
  const k = e.key;
  if (k === 'Tab') {
    e.preventDefault();
    const list = visibleHotspots(state);
    if (list.length === 0) return;
    state.focusIndex = (state.focusIndex + 1) % list.length;
    state.hover = list[state.focusIndex].id;
    return;
  }
  if (k === 'Enter') {
    const list = visibleHotspots(state);
    const h = state.focusIndex >= 0 ? list[state.focusIndex] : list[0];
    if (!h) return;
    input.pending = { x: h.x, y: 540, hotspot: h.id };
    state.hero.targetX = clamp(h.x, 90, 1190);
    state.hero.walking = true;
    return;
  }
  if (k === 'Escape') {
    state.selectedItem = null;
    state.focusIndex = -1;
    state.hover = null;
    return;
  }
  if (k >= '1' && k <= '9') {
    const item = state.inventory[Number(k) - 1];
    if (item) {
      state.selectedItem = state.selectedItem === item.id ? null : item.id;
      state.toast = state.selectedItem ? `Holding the ${item.name}. Click something in the room to use it.` : '';
    }
    return;
  }
  if (k === 'h' || k === 'H') {
    state.toast = hintFor(state);
    return;
  }
  if ((k === 'r' || k === 'R') && hasFlag(state, FLAGS.ENDED)) {
    actions.restart();
  }
}

export function hintFor(state) {
  if (!hasFlag(state, FLAGS.OIL_TAKEN)) return 'Hint: the oil can sits on the shelf, left wall.';
  if (!hasFlag(state, FLAGS.MATCHES_TAKEN)) return 'Hint: the matchbox is on the mantel, right wall.';
  if (!hasFlag(state, FLAGS.LAMP_LIT)) {
    if (!hasFlag(state, FLAGS.LAMP_OILED)) return 'Hint: hold the oil can, then click the lamp.';
    return 'Hint: hold the matches, then click the lamp.';
  }
  if (!hasFlag(state, FLAGS.KEY_TAKEN)) return 'Hint: the lit lamp shows something in the desk drawer. Ask Barnaby — he knows.';
  if (!hasFlag(state, FLAGS.DOOR_UNLOCKED)) return 'Hint: hold the brass key, then click the lantern-room door.';
  return 'Hint: the door is open. Click it and climb to the beacon.';
}
