// dialogue.js — the dialogue box: typewriter text, speaker names, click to hurry.
// One clear job: turn queued lines into one visible line at a time.

export function makeDialogue() {
  return { current: null, shown: 0, done: true, timer: 0 };
}

// Pull the next queued line into the box, but only when the box is empty:
// a finished line stays on screen until the player clicks to continue.
export function pumpDialogue(state, box) {
  if (box.current) return;
  const next = state.dialogue.shift();
  if (!next) return;
  box.current = next;
  box.shown = 0;
  box.done = false;
  box.timer = 0;
}

// Advance the typewriter by dt milliseconds; returns true when a line finished.
export function tickDialogue(box, dt) {
  if (!box.current || box.done) return false;
  box.timer += dt;
  const want = Math.floor(box.timer / 28);
  if (want > box.shown) {
    box.shown = Math.min(want, box.current.text.length);
    if (box.shown >= box.current.text.length) {
      box.done = true;
      return true;
    }
  }
  return false;
}

// A click on the dialogue box: finish the line instantly, or move to the next.
export function pokeDialogue(state, box) {
  if (!box.current) return false;
  if (!box.done) {
    box.shown = box.current.text.length;
    box.done = true;
    return true;
  }
  box.current = null;
  box.done = true;
  pumpDialogue(state, box);
  return true;
}

export function dialogueText(box) {
  if (!box.current) return '';
  return box.current.text.slice(0, box.shown);
}

export function dialogueSpeaker(box) {
  return box.current ? box.current.speaker : '';
}

// The opening line Mara speaks when the night begins.
export const OPENING_LINES = [
  { speaker: 'Mara', text: 'Another night, another storm. The lamp is dead, the door is locked, and dawn is coming whether I am ready or not.' },
  { speaker: 'Mara', text: 'First things first: oil for the lamp, and matches to wake it. The oil can is on the shelf, if the cat has not knocked it off again.' },
];
