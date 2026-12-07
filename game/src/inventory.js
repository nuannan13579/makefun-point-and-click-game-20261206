// inventory.js — the strip along the bottom: what Mara carries, what is in hand.
// One clear job: draw the inventory and answer "which slot is under this point".

export const STRIP = { x: 0, y: 700, w: 1280, h: 100 };

export function slotRect(i) {
  return { x: 480 + i * 76, y: 716, w: 64, h: 64 };
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = '#241708';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#3a2617';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 4);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, 742);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText('click an object to hold it, then click the world to use it', 24, 766);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: next hotspot · Enter: use it · H: hint · R: restart', 1256, 742);
  ctx.fillText('Click a hotspot to walk over · 1-9: hold an item', 1256, 766);
  ctx.textAlign = 'left';

  if (state.inventory.length === 0) {
    ctx.fillStyle = '#5a4a30';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('— pockets empty —', 480, 756);
    return;
  }
  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? '#6b4a1e' : '#3a2a16';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#ffe9a8' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    drawItemIcon(ctx, item, r.x + 32, r.y + 26);
    ctx.fillStyle = selected ? '#ffe9a8' : '#e8dcc0';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    const nameW = ctx.measureText(item.name).width;
    if (nameW <= 60) {
      ctx.fillText(item.name, r.x + 32, r.y + 54);
    } else {
      // two lines for long names ("Keeper's Letter")
      const parts = item.name.split(' ');
      ctx.fillText(parts[0], r.x + 32, r.y + 48);
      ctx.fillText(parts.slice(1).join(' '), r.x + 32, r.y + 60);
    }
    ctx.textAlign = 'left';
  });
  // the item in hand, named under the strip's right side
  if (state.selectedItem) {
    const item = state.inventory.find((it) => it.id === state.selectedItem);
    if (item) {
      ctx.fillStyle = '#ffe9a8';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`Holding: ${item.name} — ${item.blurb}`, 1256, 792);
      ctx.textAlign = 'left';
    }
  }
}

export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item.id === 'oil') {
    ctx.fillStyle = '#c98a2e';
    ctx.fillRect(-12, -8, 24, 18);
    ctx.beginPath();
    ctx.moveTo(12, -4);
    ctx.lineTo(20, -10);
    ctx.lineTo(20, -6);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
  } else if (item.id === 'matches') {
    ctx.fillStyle = '#d84a2a';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(-11, -6, 22, 6);
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(20, -12);
    ctx.stroke();
  } else if (item.id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 7);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 7);
    ctx.stroke();
  } else {
    // letter
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-12, -10, 24, 20);
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-8, -4 + i * 6);
      ctx.lineTo(8, -4 + i * 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Which inventory slot, if any, is under (x, y)? Returns the item id or null.
export function inventoryHit(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i].id;
    }
  }
  return null;
}
