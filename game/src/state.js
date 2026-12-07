// state.js — the whole truth of Mara's night: flags, inventory, dialogue, ending.
// One clear job: hold mutable game state and the small helpers that change it.

export const FLAGS = {
  OIL_TAKEN: 'oilTaken',
  MATCHES_TAKEN: 'matchesTaken',
  LAMP_OILED: 'lampOiled',
  LAMP_LIT: 'lampLit',
  KEY_TAKEN: 'keyTaken',
  DOOR_UNLOCKED: 'doorUnlocked',
  RADIO_ON: 'radioOn',
  CAT_PET: 'catPet',
  CAT_HINT: 'catHint',
  WINDOW_READ: 'windowRead',
  BEACON_LIT: 'beaconLit',
  ENDED: 'ended',
};

export const ITEMS = {
  OIL: { id: 'oil', name: 'Oil Can', color: '#c98a2e', blurb: 'Half full of lamp oil. Smells of storms.' },
  MATCHES: { id: 'matches', name: 'Matches', color: '#d84a2a', blurb: 'A box of long matches. Three left.' },
  KEY: { id: 'key', name: 'Brass Key', color: '#e8c25a', blurb: 'Warm brass, cut for the lantern-room door.' },
  LETTER: { id: 'letter', name: "Keeper's Letter", color: '#e8dcc0', blurb: 'A note in Mara’s own hand: “Light it before dawn.”' },
};

export function freshState() {
  return {
    flags: {},
    inventory: [],
    selectedItem: null, // id of the inventory item currently in hand
    dialogue: [], // queue of {speaker, text}
    dialogueShown: null, // line currently typed on screen
    hero: { x: 640, y: 540, targetX: 640, walking: false, face: 1, bob: 0 },
    cat: { mood: 'sleepy', x: 950, y: 570 },
    hover: null, // hotspot id under the cursor
    focusIndex: -1, // keyboard cycling through hotspots
    toast: '', // one-line hint under the scene
    moves: 0, // clicks that did something, shown on the ending screen
    startTime: Date.now(),
  };
}

export function hasFlag(state, flag) {
  return !!state.flags[flag];
}

export function setFlag(state, flag) {
  state.flags[flag] = true;
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function giveItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function say(state, speaker, text) {
  state.dialogue.push({ speaker, text });
}

export function progress(state) {
  // 0..5: how far along the night's work Mara is, for the window and the ending.
  let p = 0;
  if (hasFlag(state, FLAGS.OIL_TAKEN)) p++;
  if (hasFlag(state, FLAGS.MATCHES_TAKEN)) p++;
  if (hasFlag(state, FLAGS.LAMP_LIT)) p++;
  if (hasFlag(state, FLAGS.KEY_TAKEN)) p++;
  if (hasFlag(state, FLAGS.DOOR_UNLOCKED)) p++;
  return p;
}
