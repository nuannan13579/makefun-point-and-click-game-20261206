// puzzles.js — every hotspot in the cottage and what it does when Mara reaches it.
// One clear job: the puzzle chain. Oil -> matches -> lit lamp -> brass key -> door -> dawn.
// The cat and the radio remember what Mara has done and answer differently each time.

import { FLAGS, ITEMS, giveItem, hasFlag, hasItem, say, setFlag, takeItem } from './state.js';

export const HOTSPOTS = [
  { id: 'lamp', label: 'Oil Lamp', x: 470, y: 330, r: 62, verb: 'Look at the lamp' },
  { id: 'oilcan', label: 'Oil Can', x: 180, y: 210, r: 44, verb: 'Take the oil can' },
  { id: 'matches', label: 'Matchbox', x: 880, y: 250, r: 40, verb: 'Take the matches' },
  { id: 'drawer', label: 'Desk Drawer', x: 640, y: 470, r: 58, verb: 'Open the drawer' },
  { id: 'door', label: 'Lantern-Room Door', x: 1130, y: 380, r: 70, verb: 'Try the door' },
  { id: 'cat', label: 'Barnaby the Cat', x: 950, y: 570, r: 55, verb: 'Pet Barnaby' },
  { id: 'radio', label: 'Old Radio', x: 180, y: 430, r: 48, verb: 'Listen to the radio' },
  { id: 'window', label: 'Storm Window', x: 700, y: 210, r: 90, verb: 'Look out the window' },
  { id: 'letter', label: "Keeper's Letter", x: 560, y: 440, r: 34, verb: 'Read the letter' },
];

// Which hotspots are visible right now (taken things leave the scene).
export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'oilcan' && hasFlag(state, FLAGS.OIL_TAKEN)) return false;
    if (h.id === 'matches' && hasFlag(state, FLAGS.MATCHES_TAKEN)) return false;
    if (h.id === 'letter' && hasFlag(state, 'letterTaken')) return false;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  let best = null;
  let bestD = Infinity;
  for (const h of list) {
    const d = Math.hypot(x - h.x, y - h.y);
    if (d < h.r && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

// Mara has walked up to a hotspot: resolve what happens. Returns a short toast.
export function useHotspot(state, id) {
  state.moves++;
  const item = state.selectedItem;
  switch (id) {
    case 'oilcan': {
      if (hasFlag(state, FLAGS.OIL_TAKEN)) return 'The shelf is empty now.';
      setFlag(state, FLAGS.OIL_TAKEN);
      giveItem(state, ITEMS.OIL);
      say(state, 'Mara', 'Oil can, safe. The cat was eyeing it, but I got here first.');
      return 'Picked up the Oil Can.';
    }
    case 'matches': {
      if (hasFlag(state, FLAGS.MATCHES_TAKEN)) return 'The mantel is bare.';
      setFlag(state, FLAGS.MATCHES_TAKEN);
      giveItem(state, ITEMS.MATCHES);
      say(state, 'Mara', 'Three matches left. That is exactly three more than I need — if I am careful.');
      return 'Picked up the Matches.';
    }
    case 'lamp': {
      if (hasFlag(state, FLAGS.LAMP_LIT)) {
        say(state, 'Mara', 'The lamp burns steady now. Its light reaches every corner — even the drawer I could never see into.');
        return 'The lamp burns bright.';
      }
      if (item === 'oil' && !hasFlag(state, FLAGS.LAMP_OILED)) {
        setFlag(state, FLAGS.LAMP_OILED);
        takeItem(state, 'oil');
        say(state, 'Mara', 'Oil in. The wick drinks it up. Now it only needs a spark.');
        return 'You pour oil into the lamp.';
      }
      if (item === 'matches' && hasFlag(state, FLAGS.LAMP_OILED)) {
        setFlag(state, FLAGS.LAMP_LIT);
        takeItem(state, 'matches');
        say(state, 'Mara', 'There it is — light! The whole room wakes up. Something glints inside the desk drawer…');
        return 'The lamp flares to life!';
      }
      if (item === 'matches' && !hasFlag(state, FLAGS.LAMP_OILED)) {
        say(state, 'Mara', 'A match on a dry wick is just a sigh of smoke. The lamp needs oil first.');
        return 'The wick is dry — it needs oil.';
      }
      if (!hasFlag(state, FLAGS.LAMP_OILED)) {
        say(state, 'Mara', 'Dead as a stone. No oil in the reservoir, no flame on the wick. Oil first, then a match.');
        return 'The lamp is out of oil.';
      }
      say(state, 'Mara', 'Oiled and waiting. One match and this room stops being a cave.');
      return 'The lamp is oiled, waiting for a match.';
    }
    case 'drawer': {
      if (hasFlag(state, FLAGS.KEY_TAKEN)) {
        say(state, 'Mara', 'Empty now, except for dust and the smell of old paper. The key is already in my pocket.');
        return 'The drawer is empty.';
      }
      if (!hasFlag(state, FLAGS.LAMP_LIT)) {
        say(state, 'Mara', 'Too dark in there — my hand finds only dust and cobwebs. I need light before I go digging.');
        return 'Too dark to see inside.';
      }
      setFlag(state, FLAGS.KEY_TAKEN);
      giveItem(state, ITEMS.KEY);
      say(state, 'Mara', 'There! A brass key, warm from the lamplight. Cut for the lantern-room door — I would know that shape anywhere.');
      return 'Found the Brass Key!';
    }
    case 'door': {
      if (hasFlag(state, FLAGS.DOOR_UNLOCKED)) {
        return 'The door stands open. The stairs are waiting.';
      }
      if (item === 'key') {
        setFlag(state, FLAGS.DOOR_UNLOCKED);
        takeItem(state, 'key');
        say(state, 'Mara', 'The key turns like it was oiled yesterday. The lantern room — the light itself — is mine to wake now.');
        return 'The door swings open!';
      }
      say(state, 'Mara', 'Locked, and the key is not on its hook. Someone — probably me, last winter — hid it in this very room.');
      return 'Locked. It needs the brass key.';
    }
    case 'cat': {
      setFlag(state, FLAGS.CAT_PET);
      if (hasFlag(state, FLAGS.LAMP_LIT) && !hasFlag(state, FLAGS.CAT_HINT)) {
        setFlag(state, FLAGS.CAT_HINT);
        say(state, 'Barnaby', 'Mrrp. (Barnaby pads to the desk and bats the drawer twice, pointedly, then looks at you.)');
        say(state, 'Mara', '…You knew about the key all along, did you not? Clever cat. Terrible colleague.');
        return 'Barnaby points at the drawer.';
      }
      if (hasFlag(state, FLAGS.DOOR_UNLOCKED)) {
        say(state, 'Barnaby', 'Mrrrow! (He trots to the open door and waits, tail high. The night shift has a cat on it too.)');
        return 'Barnaby is ready to climb.';
      }
      say(state, 'Barnaby', 'Mrrp. (He headbutts your hand, then glares at the dark lamp, then at the shelf. The cat has opinions.)');
      return 'Barnaby purrs — and judges you.';
    }
    case 'radio': {
      if (!hasFlag(state, FLAGS.RADIO_ON)) {
        setFlag(state, FLAGS.RADIO_ON);
        say(state, 'Radio', '…ksssh… — storm warning for the whole coast, winds to fifty knots, all ships to harbour — ksssh…');
        say(state, 'Mara', 'Fifty knots. Somewhere out there a boat is counting on my light tonight. No pressure, then.');
        return 'The radio crackles to life.';
      }
      if (hasFlag(state, FLAGS.LAMP_LIT)) {
        say(state, 'Radio', '…ksssh… — the light at Gull Rock is dark tonight, repeat, Gull Rock is dark — ksssh…');
        say(state, 'Mara', 'Gull Rock is dark. That is my rock. My light. Time to stop talking to the cat and climb.');
        return 'Gull Rock is dark — your light.';
      }
      say(state, 'Radio', '…ksssh… — shipping forecast… seas rough… ksssh…');
      return 'Static and shipping forecasts.';
    }
    case 'window': {
      setFlag(state, FLAGS.WINDOW_READ);
      if (hasFlag(state, FLAGS.LAMP_LIT)) {
        say(state, 'Mara', 'Rain hammers the glass, but behind me the lamp is burning. For the first time tonight the dark feels like it is losing.');
        return 'Rain — and your lamp behind you.';
      }
      say(state, 'Mara', 'Black water, black sky, and somewhere in it a ship I cannot see. The sea does not wait for keepers to find their matches.');
      return 'A storm at sea.';
    }
    case 'letter': {
      setFlag(state, 'letterTaken');
      giveItem(state, ITEMS.LETTER);
      say(state, 'Mara', 'My own note, from the last keeper — me, three winters ago: “Light it before dawn. The ships do not care how tired you are.”');
      say(state, 'Mara', 'Fair enough, past me. Fair enough.');
      return 'You pocket the Keeper’s Letter.';
    }
    default:
      return '';
  }
}

// The final step: with the door open, Mara climbs to light the beacon.
export function lightBeacon(state) {
  if (!hasFlag(state, FLAGS.DOOR_UNLOCKED) || hasFlag(state, FLAGS.BEACON_LIT)) return false;
  setFlag(state, FLAGS.BEACON_LIT);
  setFlag(state, FLAGS.ENDED);
  say(state, 'Mara', 'The beacon catches — and the whole coast answers in gold. Dawn breaks over a sea that can see again.');
  return true;
}
