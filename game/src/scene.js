// scene.js — paints the cottage: walls, storm window, lamp, desk, door, cat, hero.
// One clear job: draw everything, in painterly canvas shapes, from the state.
// No image files: every brush stroke is code, so the game loads zero network assets.

import { FLAGS, hasFlag } from './state.js';
import { visibleHotspots } from './puzzles.js';

// A tiny seeded scatter so the wood grain and plaster look hand-painted, not random.
function seeded(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function woodPlank(ctx, x, y, w, h, base, dark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(40,22,8,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w, h);
  ctx.strokeStyle = 'rgba(90,55,20,0.25)';
  for (let i = 0; i < 3; i++) {
    const gy = y + 6 + seeded(x + i * 7) * (h - 12);
    ctx.beginPath();
    ctx.moveTo(x + 4, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + 3, x + w * 0.6, gy - 3, x + w - 4, gy + 1);
    ctx.stroke();
  }
}

export function drawScene(ctx, state, t) {
  const lit = hasFlag(state, FLAGS.LAMP_LIT);
  const ended = hasFlag(state, FLAGS.ENDED);

  // --- wall: warm plaster, darker while the lamp is out ---
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, lit ? '#7a5a3c' : '#4a3826');
  wall.addColorStop(1, lit ? '#5d4227' : '#33241a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 560);
  // plaster speckles
  ctx.fillStyle = 'rgba(255,230,180,0.05)';
  for (let i = 0; i < 160; i++) {
    ctx.fillRect(seeded(i) * 1280, seeded(i + 500) * 540, 2, 2);
  }
  // wooden beams
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(0, 0, 1280, 26);
  ctx.fillRect(0, 330, 1280, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 24, 1280, 4);

  drawWindow(ctx, state, t);
  drawShelfAndRadio(ctx, state, t);
  drawMantel(ctx, state, t);
  drawDoor(ctx, state, t);
  drawDesk(ctx, state, t, lit);
  drawRugAndCat(ctx, state, t);

  // --- floor ---
  const floor = ctx.createLinearGradient(0, 560, 0, 700);
  floor.addColorStop(0, '#6b4a2c');
  floor.addColorStop(1, '#4a3018');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, 1280, 140);
  for (let p = 0; p < 7; p++) {
    woodPlank(ctx, 0, 560 + p * 20, 1280, 20, p % 2 ? '#5d3f24' : '#6b4a2c', p % 2 ? '#4a3018' : '#54371f');
  }
  // lamp light pools on the floor
  if (lit) {
    const glow = ctx.createRadialGradient(470, 560, 10, 470, 560, 420);
    glow.addColorStop(0, 'rgba(255,200,90,0.35)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 480, 1280, 220);
  }

  drawHero(ctx, state, t);
  drawHotspotHints(ctx, state, t);
  if (lit) drawLampGlow(ctx, t);
  if (ended) drawEnding(ctx, state, t);

  // vignette
  const vg = ctx.createRadialGradient(640, 380, 300, 640, 380, 900);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,5,0,0.45)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawWindow(ctx, state, t) {
  const ended = hasFlag(state, FLAGS.ENDED);
  const lit = hasFlag(state, FLAGS.LAMP_LIT);
  // frame
  ctx.fillStyle = '#2e1d10';
  roundRect(ctx, 596, 56, 228, 252, 90);
  ctx.fill();
  // sky + sea
  const sky = ctx.createLinearGradient(0, 70, 0, 300);
  if (ended) {
    sky.addColorStop(0, '#f7b733');
    sky.addColorStop(0.55, '#f27d4a');
    sky.addColorStop(1, '#7ec8e3');
  } else {
    sky.addColorStop(0, lit ? '#2c3e5e' : '#141c2e');
    sky.addColorStop(0.6, '#3a4a68');
    sky.addColorStop(1, '#1d2f4d');
  }
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.moveTo(610, 300);
  ctx.lineTo(610, 140);
  ctx.quadraticCurveTo(710, 60, 810, 140);
  ctx.lineTo(810, 300);
  ctx.closePath();
  ctx.fill();
  // moon / dawn sun
  ctx.fillStyle = ended ? '#fff3b0' : '#e8e4c8';
  ctx.beginPath();
  ctx.arc(ended ? 700 : 760, ended ? 150 : 110, ended ? 34 : 20, 0, Math.PI * 2);
  ctx.fill();
  if (!ended) {
    ctx.fillStyle = 'rgba(232,228,200,0.25)';
    ctx.beginPath();
    ctx.arc(760, 110, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  // sea
  ctx.fillStyle = ended ? '#3f8fb5' : '#16283f';
  ctx.beginPath();
  ctx.moveTo(610, 235);
  ctx.lineTo(810, 235);
  ctx.lineTo(810, 300);
  ctx.lineTo(610, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = ended ? 'rgba(255,240,180,0.8)' : 'rgba(180,210,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = 248 + i * 13;
    const off = Math.sin(t / 700 + i * 2) * 8;
    ctx.beginPath();
    ctx.moveTo(625 + off, wy);
    ctx.quadraticCurveTo(700, wy - 4, 795 - off, wy);
    ctx.stroke();
  }
  // rain streaks while the storm lasts
  if (!ended) {
    ctx.strokeStyle = 'rgba(190,215,245,0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      const rx = 615 + seeded(i * 3) * 190;
      const ry = 70 + ((seeded(i * 7) * 240 + t * 0.35) % 240);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 16);
      ctx.stroke();
    }
  }
  // cross bars
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(706, 70, 8, 232);
  ctx.fillRect(610, 168, 200, 8);
  ctx.fillRect(610, 232, 200, 6);
  // sill
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(590, 300, 240, 12);
}

function drawShelfAndRadio(ctx, state, t) {
  // top shelf with the oil can
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(110, 226, 170, 12);
  ctx.fillRect(126, 238, 10, 26);
  ctx.fillRect(254, 238, 10, 26);
  if (!hasFlag(state, FLAGS.OIL_TAKEN)) {
    // oil can: brass body, spout, handle
    ctx.fillStyle = '#c98a2e';
    roundRect(ctx, 150, 178, 52, 48, 8);
    ctx.fill();
    ctx.fillStyle = '#a86f1f';
    ctx.beginPath();
    ctx.moveTo(202, 190);
    ctx.lineTo(228, 176);
    ctx.lineTo(228, 186);
    ctx.lineTo(202, 202);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5c17';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(152, 202, 12, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,140,0.7)';
    ctx.fillRect(158, 184, 6, 34);
  }
  // lower shelf with the radio
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(110, 452, 170, 12);
  ctx.fillStyle = '#5a3a1e';
  roundRect(ctx, 130, 398, 120, 54, 8);
  ctx.fill();
  ctx.fillStyle = '#2c1c0e';
  ctx.beginPath();
  ctx.arc(160, 425, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(205, 425, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hasFlag(state, FLAGS.RADIO_ON) ? '#7ee787' : '#3a2a18';
  ctx.fillRect(232, 412, 10, 26);
  // antenna
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(240, 398);
  ctx.lineTo(268, 352);
  ctx.stroke();
  if (hasFlag(state, FLAGS.RADIO_ON)) {
    ctx.fillStyle = `rgba(126,231,135,${0.4 + 0.3 * Math.sin(t / 200)})`;
    ctx.beginPath();
    ctx.arc(237, 408, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // books on the shelf
  const cols = ['#7a3b2e', '#2e5a4a', '#4a3b7a'];
  cols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(116 + i * 16, 396 - (i % 2) * 6, 13, 56 + (i % 2) * 6);
  });
}

function drawMantel(ctx, state, t) {
  // fireplace + mantel on the right wall
  ctx.fillStyle = '#4a3b34';
  ctx.fillRect(840, 180, 180, 130);
  ctx.fillStyle = '#2a201c';
  roundRect(ctx, 880, 230, 100, 80, 20);
  ctx.fill();
  // embers
  const flick = 0.5 + 0.5 * Math.sin(t / 130);
  const ember = ctx.createRadialGradient(930, 290, 4, 930, 290, 46);
  ember.addColorStop(0, `rgba(255,${140 + Math.floor(flick * 60)},40,0.85)`);
  ember.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = ember;
  ctx.beginPath();
  ctx.arc(930, 290, 46, 0, Math.PI * 2);
  ctx.fill();
  // mantel shelf + matches
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(830, 168, 200, 12);
  if (!hasFlag(state, FLAGS.MATCHES_TAKEN)) {
    ctx.fillStyle = '#d84a2a';
    roundRect(ctx, 852, 132, 56, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(856, 138, 48, 12);
    ctx.fillStyle = '#3a2a18';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.fillText('MATCHES', 857, 147);
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(906, 140);
    ctx.lineTo(918, 132);
    ctx.stroke();
  }
  // a little clock on the mantel
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(990, 148, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a201c';
  ctx.beginPath();
  ctx.arc(990, 148, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(990, 148);
  ctx.lineTo(990, 138);
  ctx.moveTo(990, 148);
  ctx.lineTo(998, 150);
  ctx.stroke();
}

function drawDoor(ctx, state, t) {
  const open = hasFlag(state, FLAGS.DOOR_UNLOCKED);
  const ended = hasFlag(state, FLAGS.ENDED);
  // frame
  ctx.fillStyle = '#2e1d10';
  roundRect(ctx, 1052, 150, 168, 410, 70);
  ctx.fill();
  if (open) {
    // open doorway: the lantern-room stair, glowing
    const glow = ctx.createLinearGradient(0, 170, 0, 550);
    glow.addColorStop(0, ended ? '#ffe9a8' : '#f7c95c');
    glow.addColorStop(1, '#7a4a1e');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(1068, 550);
    ctx.lineTo(1068, 230);
    ctx.quadraticCurveTo(1136, 165, 1204, 230);
    ctx.lineTo(1204, 550);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2617';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(1076, 500 - i * 62, 120, 10);
    }
    ctx.fillStyle = 'rgba(255,240,180,0.9)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('the lantern room', 1136, 282);
    ctx.textAlign = 'left';
  } else {
    // closed door: planks, brass knob, keyhole, small round window
    ctx.fillStyle = '#5d3f24';
    ctx.beginPath();
    ctx.moveTo(1068, 550);
    ctx.lineTo(1068, 230);
    ctx.quadraticCurveTo(1136, 165, 1204, 230);
    ctx.lineTo(1204, 550);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,8,0.5)';
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(1068 + i * 34, 200);
      ctx.lineTo(1068 + i * 34, 550);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.arc(1188, 400, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1a0c';
    ctx.beginPath();
    ctx.arc(1136, 400, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1133, 404, 6, 12);
    // round window on the door
    ctx.fillStyle = '#1d2f4d';
    ctx.beginPath();
    ctx.arc(1136, 260, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1136, 260, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1110, 260);
    ctx.lineTo(1162, 260);
    ctx.moveTo(1136, 234);
    ctx.lineTo(1136, 286);
    ctx.stroke();
    // painted sign
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, 1096, 320, 80, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#3a2617';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LANTERN', 1136, 333);
    ctx.fillText('ROOM', 1136, 345);
    ctx.textAlign = 'left';
  }
}

function drawDesk(ctx, state, t, lit) {
  // desk top and legs
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(380, 430, 340, 16);
  ctx.fillRect(392, 446, 14, 114);
  ctx.fillRect(694, 446, 14, 114);
  // drawer front
  ctx.fillStyle = '#5d3f24';
  roundRect(ctx, 596, 452, 96, 66, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,22,8,0.5)';
  ctx.strokeRect(600, 456, 88, 58);
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(644, 485, 7, 0, Math.PI * 2);
  ctx.fill();
  if (hasFlag(state, FLAGS.LAMP_LIT) && !hasFlag(state, FLAGS.KEY_TAKEN)) {
    // the key glints in the half-open drawer
    ctx.fillStyle = '#5d3f24';
    ctx.fillRect(596, 446, 96, 10);
    const glint = 0.5 + 0.5 * Math.sin(t / 240);
    ctx.fillStyle = `rgba(255,225,120,${0.5 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(644, 452, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // letter on the desk
  if (!hasFlag(state, 'letterTaken')) {
    ctx.save();
    ctx.translate(560, 442);
    ctx.rotate(-0.12);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-22, -16, 44, 32);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, -8 + i * 8);
      ctx.lineTo(16, -8 + i * 8);
      ctx.stroke();
    }
    ctx.restore();
  }
  // the oil lamp, the heart of the room
  const lx = 470;
  const ly = 430;
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - 26, ly - 6, 52, 8); // base
  ctx.fillStyle = '#c98a2e';
  ctx.beginPath();
  ctx.ellipse(lx, ly - 22, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a86f1f';
  ctx.fillRect(lx - 4, ly - 66, 8, 46); // stem
  if (lit) {
    // flame
    const fl = 1 + 0.12 * Math.sin(t / 90);
    const flame = ctx.createLinearGradient(lx, ly - 110, lx, ly - 60);
    flame.addColorStop(0, '#fff3b0');
    flame.addColorStop(0.5, '#ffb347');
    flame.addColorStop(1, '#e85d04');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 108 * fl);
    ctx.quadraticCurveTo(lx + 13, ly - 82, lx, ly - 62);
    ctx.quadraticCurveTo(lx - 13, ly - 82, lx, ly - 108 * fl);
    ctx.fill();
    // glass chimney
    ctx.strokeStyle = 'rgba(255,240,200,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly - 62);
    ctx.quadraticCurveTo(lx - 16, ly - 92, lx - 8, ly - 104);
    ctx.moveTo(lx + 12, ly - 62);
    ctx.quadraticCurveTo(lx + 16, ly - 92, lx + 8, ly - 104);
    ctx.stroke();
  } else {
    // cold wick
    ctx.strokeStyle = '#2a1a0c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 66);
    ctx.lineTo(lx, ly - 76);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,200,200,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx - 12, ly - 66);
    ctx.quadraticCurveTo(lx - 16, ly - 96, lx - 8, ly - 108);
    ctx.moveTo(lx + 12, ly - 66);
    ctx.quadraticCurveTo(lx + 16, ly - 96, lx + 8, ly - 108);
    ctx.stroke();
  }
}

function drawRugAndCat(ctx, state, t) {
  // round rug
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(950, 584, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8542f';
  ctx.beginPath();
  ctx.ellipse(950, 584, 110, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(950, 584, 70, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  drawCat(ctx, state, t);
}

function drawCat(ctx, state, t) {
  const { x, y } = state.cat;
  const purr = hasFlag(state, FLAGS.CAT_PET);
  const breathe = 1 + 0.03 * Math.sin(t / 500);
  // tail, swaying
  ctx.strokeStyle = '#3a3a3a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const wag = Math.sin(t / 300) * 10;
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 6);
  ctx.quadraticCurveTo(x - 78, y - 26 + wag, x - 66, y - 44 + wag);
  ctx.stroke();
  // body
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.ellipse(x, y - 12, 56 * breathe, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = 'rgba(20,20,20,0.6)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 16, y - 34);
    ctx.lineTo(x + i * 16, y - 12);
    ctx.stroke();
  }
  // head
  ctx.fillStyle = '#444444';
  ctx.beginPath();
  ctx.arc(x + 52, y - 30, 24, 0, Math.PI * 2);
  ctx.fill();
  // ears
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 46);
  ctx.lineTo(x + 40, y - 66);
  ctx.lineTo(x + 52, y - 50);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 56, y - 50);
  ctx.lineTo(x + 66, y - 66);
  ctx.lineTo(x + 70, y - 46);
  ctx.closePath();
  ctx.fill();
  // eyes: green slits, closed in a happy blink when petted
  if (purr && Math.floor(t / 900) % 2 === 0) {
    ctx.strokeStyle = '#7ee787';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 42, y - 32);
    ctx.quadraticCurveTo(x + 46, y - 28, x + 50, y - 32);
    ctx.moveTo(x + 56, y - 32);
    ctx.quadraticCurveTo(x + 60, y - 28, x + 64, y - 32);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#9be15d';
    ctx.beginPath();
    ctx.ellipse(x + 46, y - 32, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 60, y - 32, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(x + 45, y - 36, 2, 8);
    ctx.fillRect(x + 59, y - 36, 2, 8);
  }
  // nose + whiskers
  ctx.fillStyle = '#d8707a';
  ctx.beginPath();
  ctx.moveTo(x + 70, y - 24);
  ctx.lineTo(x + 76, y - 24);
  ctx.lineTo(x + 73, y - 19);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(230,230,230,0.7)';
  ctx.lineWidth = 1;
  for (const dy of [-28, -22]) {
    ctx.beginPath();
    ctx.moveTo(x + 72, dy);
    ctx.lineTo(x + 92, dy - 3);
    ctx.stroke();
  }
}

function drawHero(ctx, state, t) {
  const h = state.hero;
  const bob = h.walking ? Math.abs(Math.sin(t / 140)) * 4 : Math.sin(t / 600) * 1.5;
  const x = h.x;
  const y = h.y - bob;
  const f = h.face; // 1 facing right, -1 facing left
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(h.x, h.y + 52, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs: dark trousers, mid-step when walking
  const step = h.walking ? Math.sin(t / 140) * 10 : 0;
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x - 8 + step, y + 52);
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x + 8 - step, y + 52);
  ctx.stroke();
  // coat: deep teal, keeper's yellow trim
  ctx.fillStyle = '#1f5a5a';
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 22);
  ctx.quadraticCurveTo(x - 24, y - 22, x, y - 28);
  ctx.quadraticCurveTo(x + 24, y - 22, x + 20, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.fillRect(x - 20, y + 18, 40, 4);
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(x, y - 8, 4, 0, Math.PI * 2);
  ctx.fill();
  // arms
  ctx.strokeStyle = '#1f5a5a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 16);
  ctx.lineTo(x - 24 + step * 0.5, y + 8);
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x + 24 - step * 0.5, y + 8);
  ctx.stroke();
  // head + hair + cap
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 42, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2617';
  ctx.beginPath();
  ctx.arc(x, y - 46, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c25a';
  ctx.fillRect(x - 16, y - 58, 32, 7);
  ctx.fillRect(x - 16, y - 58, 32, 3);
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(x + f * 16, y - 55, 3, 0, Math.PI * 2);
  ctx.fill();
  // eye
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + f * 6, y - 42, 2, 0, Math.PI * 2);
  ctx.fill();
  // satchel strap
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 24);
  ctx.lineTo(x + 14, y + 14);
  ctx.stroke();
  // name tag above her head
  ctx.fillStyle = 'rgba(20,12,4,0.65)';
  roundRect(ctx, x - 30, y - 88, 60, 20, 8);
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARA', x, y - 74);
  ctx.textAlign = 'left';
}

function drawHotspotHints(ctx, state, t) {
  const pulse = 0.55 + 0.35 * Math.sin(t / 350);
  for (const h of visibleHotspots(state)) {
    const active = state.hover === h.id || state.focusIndex >= 0;
    const a = state.hover === h.id ? 0.95 : pulse * 0.7;
    ctx.strokeStyle = `rgba(255,225,140,${a})`;
    ctx.lineWidth = state.hover === h.id ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 10 + (state.hover === h.id ? 4 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,225,140,${a})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, 3, 0, Math.PI * 2);
    ctx.fill();
    if (state.hover === h.id) {
      ctx.fillStyle = 'rgba(20,12,4,0.8)';
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(h.verb).width + 20;
      roundRect(ctx, h.x - w / 2, h.y - h.r - 34, w, 26, 10);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'center';
      ctx.fillText(h.verb, h.x, h.y - h.r - 16);
      ctx.textAlign = 'left';
    }
  }
}

function drawLampGlow(ctx, t) {
  const flick = 0.75 + 0.1 * Math.sin(t / 110) + 0.05 * Math.sin(t / 47);
  const glow = ctx.createRadialGradient(470, 340, 20, 470, 340, 340);
  glow.addColorStop(0, `rgba(255,205,100,${0.28 * flick})`);
  glow.addColorStop(1, 'rgba(255,205,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(100, 0, 800, 700);
}

function drawEnding(ctx, state, t) {
  // dawn washes over the cottage as the beacon turns
  const a = 0.25 + 0.1 * Math.sin(t / 800);
  const dawn = ctx.createLinearGradient(0, 0, 0, 560);
  dawn.addColorStop(0, `rgba(247,183,51,${a})`);
  dawn.addColorStop(1, 'rgba(247,183,51,0)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, 1280, 560);
  // the ending card
  ctx.fillStyle = 'rgba(16,10,4,0.88)';
  roundRect(ctx, 290, 150, 700, 330, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8c25a';
  ctx.lineWidth = 2;
  roundRect(ctx, 290, 150, 700, 330, 18);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS LIT', 640, 220);
  ctx.fillStyle = '#f5e6c8';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Dawn breaks over a sea that can see again.', 640, 262);
  ctx.font = '16px Georgia, serif';
  const mins = Math.max(1, Math.round((Date.now() - state.startTime) / 60000));
  ctx.fillText(`Mara kept the light in ${state.moves} moves and about ${mins} minute${mins === 1 ? '' : 's'}.`, 640, 300);
  ctx.fillText('Barnaby supervised the whole thing, obviously.', 640, 330);
  ctx.fillStyle = '#e8c25a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— THE END —  ·  click or press R to play again', 640, 400);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#c9b98a';
  ctx.fillText('“Light it before dawn. The ships do not care how tired you are.”', 640, 440);
  ctx.textAlign = 'left';
}
