// The Lantern Widow — painting: every pixel the game draws, in canvas 2D.
// One module draws the sky, the sea, the shore, the tower, the figures, the
// hotspots and chips, the dialogue box, the portraits and the inventory
// strip. Nothing here holds state; engine.js owns the game object this reads.

import {
  W, H, COLORS, SCENE_BOTTOM_PLAY, SCENE_BOTTOM_FULL, DIALOGUE_TOP, DIALOGUE_H,
  INVENTORY_TOP, TOWER, POOL, NEST, GULLS, SEA_BOAT, SHORE, END_PANEL, ITEMS, LINES,
} from './config.js';
import { inventoryItems, endStatsText } from './state.js';
import { visibleText } from './dialogue.js';
import { hotspotsFor, CHIP_H } from './hotspots.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// --- sky, sea, sand ---------------------------------------------------------

function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 300);
  // Storm clouds: fixed dark ellipses, unmoving.
  ctx.fillStyle = 'rgba(8, 14, 26, 0.55)';
  const clouds = [
    [180, 60, 190, 26], [520, 110, 230, 30], [900, 50, 200, 24],
    [60, 150, 160, 22], [700, 170, 210, 26], [1150, 130, 170, 22],
  ];
  for (const [x, y, rx, ry] of clouds) ellipse(ctx, x, y, rx, ry), ctx.fill();
  // The gold horizon glow where the storm breaks.
  const hg = ctx.createLinearGradient(0, 232, 0, 302);
  hg.addColorStop(0, 'rgba(200, 146, 46, 0)');
  hg.addColorStop(0.55, 'rgba(200, 146, 46, 0.5)');
  hg.addColorStop(1, 'rgba(200, 146, 46, 0.08)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 232, W, 70);
}

function drawSea(ctx, top, bottom) {
  ctx.fillStyle = COLORS.sea;
  ctx.fillRect(0, top, W, bottom - top);
  ctx.strokeStyle = COLORS.seaLine;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.55;
  const rows = [0.25, 0.5, 0.75];
  for (const f of rows) {
    const y = top + (bottom - top) * f;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin((x + f * 300) * 0.02) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawSand(ctx, top, bottom, seedSpots) {
  ctx.fillStyle = COLORS.sand;
  ctx.fillRect(0, top, W, bottom - top);
  ctx.fillStyle = COLORS.sandDark;
  const spots = seedSpots || [
    [260, 545, 70, 16], [330, 560, 90, 18], [560, 500, 60, 14],
    [760, 580, 80, 16], [1020, 520, 70, 14], [420, 680, 80, 16],
    [900, 670, 70, 14],
  ];
  for (const [x, y, rx, ry] of spots) {
    if (y > bottom - 6) continue;
    ellipse(ctx, x, y, rx, ry), ctx.fill();
  }
}

// --- figures ---------------------------------------------------------------

function drawWren(ctx, x, feetY, scale = 1) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  // Robe.
  ctx.fillStyle = COLORS.wrenTeal;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.lineTo(-9, -44);
  ctx.lineTo(9, -44);
  ctx.lineTo(13, 0);
  ctx.closePath();
  ctx.fill();
  // Hooded head.
  ctx.fillStyle = COLORS.wrenTeal;
  ctx.beginPath();
  ctx.arc(0, -52, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -51, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMaraFigure(ctx, x, feetY, scale = 1) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  // Robe.
  ctx.fillStyle = COLORS.maraPurple;
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.lineTo(-10, -52);
  ctx.lineTo(10, -52);
  ctx.lineTo(15, 0);
  ctx.closePath();
  ctx.fill();
  // Head with white bun.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -60, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.hairWhite;
  ctx.beginPath();
  ctx.arc(0, -72, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, feetY, scale = 1) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  // Coat.
  ctx.fillStyle = COLORS.bramBrown;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-10, -48);
  ctx.lineTo(10, -48);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  // Hat.
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(0, -56, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-16, -58, 32, 4);
  // Face and beard.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -52, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(-7, -48);
  ctx.lineTo(7, -48);
  ctx.lineTo(0, -36);
  ctx.closePath();
  ctx.fill();
  // Lantern in hand.
  ctx.fillStyle = COLORS.goldBright;
  ctx.beginPath();
  ctx.arc(16, -30, 5, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(16, -30, 2, 16, -30, 22);
  glow.addColorStop(0, 'rgba(242, 181, 68, 0.55)');
  glow.addColorStop(1, 'rgba(242, 181, 68, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(16, -30, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- portraits (dialogue box): hooded heads that read as the characters ----

export function drawPortrait(ctx, who, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  // Shoulders.
  ctx.fillStyle =
    who === 'mara' ? COLORS.maraPurple : who === 'bram' ? COLORS.bramBrown : COLORS.wrenTeal;
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.95);
  ctx.quadraticCurveTo(-r * 0.9, r * 0.1, -r * 0.55, -r * 0.15);
  ctx.lineTo(r * 0.55, -r * 0.15);
  ctx.quadraticCurveTo(r * 0.9, r * 0.1, r, r * 0.95);
  ctx.closePath();
  ctx.fill();
  // Hood.
  ctx.beginPath();
  ctx.arc(0, -r * 0.12, r * 0.62, Math.PI, 0);
  ctx.fill();
  // Face.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -r * 0.1, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  if (who === 'mara') {
    // White bun on top of the hood.
    ctx.fillStyle = COLORS.hairWhite;
    ctx.beginPath();
    ctx.arc(0, -r * 0.72, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
  if (who === 'bram') {
    // Hat brim and beard.
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(-r * 0.62, -r * 0.52, r * 1.24, r * 0.14);
    ctx.beginPath();
    ctx.arc(0, -r * 0.52, r * 0.42, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#d8d2c2';
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, r * 0.12);
    ctx.lineTo(r * 0.3, r * 0.12);
    ctx.lineTo(0, r * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// --- the tower (scene 1) ----------------------------------------------------

function drawTower(ctx, state) {
  const T = TOWER;
  // Wall.
  const wg = ctx.createLinearGradient(T.x0, 0, T.x1, 0);
  wg.addColorStop(0, COLORS.towerWall);
  wg.addColorStop(1, COLORS.towerWallDark);
  ctx.fillStyle = wg;
  ctx.fillRect(T.x0, T.roofEavesY, T.x1 - T.x0, SCENE_BOTTOM_PLAY - T.roofEavesY);
  // Roof: peak 26px below the frame top, so the lamp chip has clear margin.
  ctx.fillStyle = COLORS.towerRoof;
  ctx.beginPath();
  ctx.moveTo(T.roofPeak.x, T.roofPeak.y);
  ctx.lineTo(T.x0 + 8, T.roofEavesY);
  ctx.lineTo(T.x1 - 8, T.roofEavesY);
  ctx.closePath();
  ctx.fill();
  // Lamp room.
  ctx.fillStyle = COLORS.lampRoom;
  ctx.fillRect(T.lampRoom.x0, T.lampRoom.y0, T.lampRoom.x1 - T.lampRoom.x0, T.lampRoom.y1 - T.lampRoom.y0);
  // The lens.
  const lens = T.lens;
  ctx.fillStyle = '#2a2f38';
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, lens.r + 8, 0, Math.PI * 2);
  ctx.fill();
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(lens.x, lens.y, 6, lens.x, lens.y, lens.r + 46);
    glow.addColorStop(0, 'rgba(247, 201, 72, 0.85)');
    glow.addColorStop(0.5, 'rgba(247, 201, 72, 0.28)');
    glow.addColorStop(1, 'rgba(247, 201, 72, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lens.x, lens.y, lens.r + 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.lensLit;
  } else {
    ctx.fillStyle = COLORS.lensDark;
  }
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, lens.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = state.lampLit ? COLORS.goldPale : '#3a4a5c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, lens.r - 12, 0, Math.PI * 2);
  ctx.stroke();
  // Mara's room, with its warm lantern.
  ctx.fillStyle = '#7a6a4d';
  ctx.fillRect(T.maraRoom.x0, T.maraRoom.y0, T.maraRoom.x1 - T.maraRoom.x0, T.maraRoom.y1 - T.maraRoom.y0);
  const lampGlow = ctx.createRadialGradient(1196, 232, 4, 1196, 232, 70);
  lampGlow.addColorStop(0, 'rgba(242, 181, 68, 0.5)');
  lampGlow.addColorStop(1, 'rgba(242, 181, 68, 0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(1126, 162, 140, 140);
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(1190, 214, 12, 26);
  ctx.fillStyle = COLORS.goldBright;
  ctx.fillRect(1192, 220, 8, 14);
  // Shelves.
  ctx.fillStyle = '#5c4c34';
  ctx.fillRect(1206, 262, 48, 6);
  ctx.fillRect(1206, 292, 48, 6);
  drawMaraFigure(ctx, T.mara.x, 326);
  // Winch room.
  ctx.fillStyle = COLORS.towerWall;
  ctx.fillRect(T.winchRoom.x0, T.winchRoom.y0, T.winchRoom.x1 - T.winchRoom.x0, T.winchRoom.y1 - T.winchRoom.y0);
  // The winch wheel.
  const wheel = T.wheel;
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(wheel.x, wheel.y, wheel.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (const a of [0, Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4]) {
    ctx.beginPath();
    ctx.moveTo(wheel.x - Math.cos(a) * wheel.r, wheel.y - Math.sin(a) * wheel.r);
    ctx.lineTo(wheel.x + Math.cos(a) * wheel.r, wheel.y + Math.sin(a) * wheel.r);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c4c34';
  ctx.beginPath();
  ctx.arc(wheel.x, wheel.y, 9, 0, Math.PI * 2);
  ctx.fill();
  // The chain: 2px warm gold down the tower's right edge, brighter once used.
  ctx.save();
  ctx.strokeStyle = state.winchRaised ? COLORS.goldBright : COLORS.gold;
  ctx.lineWidth = 2;
  if (state.winchRaised) {
    ctx.shadowColor = COLORS.goldBright;
    ctx.shadowBlur = 8;
  }
  ctx.beginPath();
  ctx.moveTo(T.pulley.x, T.pulley.y);
  ctx.lineTo(T.chainX, wheel.y);
  ctx.lineTo(wheel.x + wheel.r, wheel.y);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = COLORS.goldBright;
  ctx.beginPath();
  ctx.arc(T.pulley.x, T.pulley.y, 5, 0, Math.PI * 2);
  ctx.fill();
  // Door.
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(T.door.x0, T.door.y0, T.door.x1 - T.door.x0, T.door.y1 - T.door.y0);
  ctx.strokeStyle = '#5c4c34';
  ctx.lineWidth = 4;
  ctx.strokeRect(T.door.x0 + 4, T.door.y0 + 4, T.door.x1 - T.door.x0 - 8, T.door.y1 - T.door.y0 - 8);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(T.door.x1 - 18, 545, 5, 0, Math.PI * 2);
  ctx.fill();
}

// --- gulls, pool, boat (scene 1) --------------------------------------------

function drawGull(ctx, x, y, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = '#eef0ea';
  ellipse(ctx, 0, 0, 17, 11), ctx.fill();
  ctx.beginPath();
  ctx.arc(14, -8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(20, -9);
  ctx.lineTo(28, -6);
  ctx.lineTo(20, -5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8bcb0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.quadraticCurveTo(4, -12, 12, -7);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.lineTo(-24, 6);
  ctx.stroke();
  ctx.strokeStyle = '#c8922e';
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(-4, 16);
  ctx.moveTo(4, 10);
  ctx.lineTo(4, 16);
  ctx.stroke();
  ctx.restore();
}

function drawNest(ctx, state) {
  const ledge = NEST.ledge;
  ctx.fillStyle = '#5c5348';
  ellipse(ctx, (ledge.x0 + ledge.x1) / 2, ledge.y1 - 6, (ledge.x1 - ledge.x0) / 2, 14), ctx.fill();
  ctx.fillStyle = '#6b4a2e';
  ellipse(ctx, NEST.x, NEST.y, 42, 12), ctx.fill();
  ctx.strokeStyle = '#4a3018';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(NEST.x, NEST.y, 30, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  drawGull(ctx, GULLS[0].x, GULLS[0].y, false);
  drawGull(ctx, GULLS[1].x, GULLS[1].y, true);
  // A white feather: what is left once the shard is taken.
  if (state.hasShard) {
    ctx.fillStyle = '#eef0ea';
    ellipse(ctx, NEST.x + 6, NEST.y - 4, 10, 4), ctx.fill();
  }
}

function drawPool(ctx, state) {
  ctx.fillStyle = '#2e6f8a';
  ellipse(ctx, POOL.x, POOL.y, POOL.rx, POOL.ry), ctx.fill();
  ctx.fillStyle = '#4a94b0';
  ellipse(ctx, POOL.x, POOL.y - 3, POOL.rx - 16, POOL.ry - 8), ctx.fill();
  ctx.strokeStyle = 'rgba(232, 226, 210, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(POOL.x - 20, POOL.y - 6, 26, 5, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  // The crank glints in the rocks once the pool has been disturbed.
  if (state.poolDisturbed && !state.hasCrank) {
    ctx.fillStyle = COLORS.goldBright;
    ctx.save();
    ctx.translate(POOL.x + 22, POOL.y - 2);
    ctx.rotate(0.6);
    ctx.fillRect(-8, -2, 16, 4);
    ctx.restore();
  }
}

function drawSeaBoat(ctx) {
  const b = SEA_BOAT;
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.moveTo(b.x0, b.y0 + 12);
  ctx.lineTo(b.x1, b.y0 + 12);
  ctx.lineTo(b.x1 - 16, b.y1);
  ctx.lineTo(b.x0 + 16, b.y1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(b.mastX, b.y0 + 12);
  ctx.lineTo(b.mastX, b.mastTop);
  ctx.stroke();
}

// --- the beam -----------------------------------------------------------------

function drawBeam(ctx, x0, y0, x1, y1) {
  const layers = [
    { w: 90, a: 0.07 },
    { w: 46, a: 0.14 },
    { w: 18, a: 0.28 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const layer of layers) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const hw = layer.w / 2;
    ctx.fillStyle = `rgba(247, 201, 72, ${layer.a})`;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 + nx * hw, y1 + ny * hw);
    ctx.lineTo(x1 - nx * hw, y1 - ny * hw);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// --- hotspots and chips -------------------------------------------------------

function drawHotspots(ctx, hotspots) {
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const hs of hotspots) {
    // Dashed outline.
    ctx.strokeStyle = 'rgba(200, 146, 46, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 5]);
    rr(ctx, hs.rect.x, hs.rect.y, hs.rect.w, hs.rect.h, 6);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label chip.
    const chip = hs.chip;
    ctx.fillStyle = '#0d1420';
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 4);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 1;
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 4);
    ctx.stroke();
    ctx.fillStyle = COLORS.goldPale;
    ctx.fillText(`${hs.verb} — ${hs.label}`, chip.x + chip.w / 2, chip.y + chip.h / 2 + 1);
  }
  ctx.restore();
}

// --- dialogue box and inventory strip -----------------------------------------

function drawDialogueBox(ctx, dialogue) {
  if (!dialogue.current) return;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 20, 32, 0.94)';
  ctx.fillRect(0, DIALOGUE_TOP, W, DIALOGUE_H);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(1, DIALOGUE_TOP + 1, W - 2, DIALOGUE_H - 2);
  drawPortrait(ctx, dialogue.current.speaker, 62, DIALOGUE_TOP + 53, 26);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 19px Georgia, serif';
  const name =
    dialogue.current.speaker === 'mara'
      ? 'Mara'
      : dialogue.current.speaker === 'bram'
        ? 'Bram'
        : 'Wren';
  ctx.fillText(name, 108, DIALOGUE_TOP + 32);
  ctx.fillStyle = COLORS.text;
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, visibleText(dialogue), 1100);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 108, DIALOGUE_TOP + 62 + i * 26);
  });
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', W - 24, DIALOGUE_TOP + DIALOGUE_H - 12);
  ctx.restore();
}

function drawGlyph(ctx, glyph, x, y, used) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = used ? 0.45 : 1;
  if (glyph === 'shard') {
    ctx.fillStyle = '#cfd6de';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(9, 8);
    ctx.lineTo(-9, 8);
    ctx.closePath();
    ctx.fill();
  } else if (glyph === 'oil') {
    ctx.fillStyle = '#c8a24a';
    ctx.fillRect(-8, -6, 16, 16);
    ctx.fillStyle = '#8a6a3e';
    ctx.fillRect(-4, -12, 8, 6);
  } else if (glyph === 'crank') {
    ctx.strokeStyle = '#e8c97a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(10, 6);
    ctx.stroke();
  } else if (glyph === 'book') {
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(-8, -11, 16, 22);
    ctx.fillStyle = '#e8c97a';
    ctx.fillRect(-5, -8, 10, 3);
    ctx.fillRect(-5, -2, 10, 3);
    ctx.fillRect(-5, 4, 10, 3);
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, INVENTORY_TOP, W, H - INVENTORY_TOP);
  ctx.strokeStyle = 'rgba(200, 146, 46, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_TOP + 0.5);
  ctx.lineTo(W, INVENTORY_TOP + 0.5);
  ctx.stroke();
  // Left label and hint.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('I N V E N T O R Y', 24, INVENTORY_TOP + 28);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('click an object, then click where to use it', 24, INVENTORY_TOP + 52);
  // Slots.
  const items = inventoryItems(state);
  const slotW = 150;
  const slotH = 56;
  const gap = 12;
  const totalW = 4 * slotW + 3 * gap;
  const x0 = (W - totalW) / 2;
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * (slotW + gap);
    const y = INVENTORY_TOP + 16;
    const item = items[i];
    ctx.fillStyle = '#131c2a';
    rr(ctx, x, y, slotW, slotH, 6);
    ctx.fill();
    ctx.strokeStyle =
      item && state.selected === item.id ? COLORS.goldBright : 'rgba(200, 146, 46, 0.45)';
    ctx.lineWidth = item && state.selected === item.id ? 2.5 : 1;
    rr(ctx, x, y, slotW, slotH, 6);
    ctx.stroke();
    if (!item) continue;
    const def = ITEMS.find((d) => d.id === item.id);
    drawGlyph(ctx, def.glyph, x + 24, y + slotH / 2, item.used);
    ctx.fillStyle = item.used ? COLORS.textDim : COLORS.text;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(def.name, x + 42, y + 24);
    ctx.fillStyle = COLORS.textDim;
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(item.used ? '— used —' : def.use, x + 42, y + 44);
  }
  // Objective, right-aligned.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.goldPale;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(state.objective, W - 24, INVENTORY_TOP + 46);
  ctx.restore();
}

// --- scene 1: the lighthouse ---------------------------------------------------

function drawScene1(ctx, game, bottom) {
  const { state, rain, time } = game;
  drawSky(ctx, time);
  drawSea(ctx, 300, 460);
  drawSand(ctx, 460, bottom);
  drawSeaBoat(ctx);
  drawNest(ctx, state);
  drawPool(ctx, state);
  drawTower(ctx, state);
  // The shore path, once the lamp is lit: footprints and a signpost.
  if (state.lampLit) {
    ctx.fillStyle = '#4a3a28';
    const prints = [[36, 566], [62, 576], [92, 568], [122, 578], [152, 572]];
    for (const [x, y] of prints) ellipse(ctx, x, y, 7, 4), ctx.fill();
    ctx.fillStyle = '#5c4c34';
    ctx.fillRect(102, 512, 6, 52);
    ctx.fillStyle = '#8a6a3e';
    ctx.fillRect(76, 500, 60, 22);
    // The boat glyph on the sign: hull, mast and sail, so it reads as a boat.
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath();
    ctx.moveTo(88, 518);
    ctx.lineTo(124, 518);
    ctx.lineTo(118, 512);
    ctx.lineTo(94, 512);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8e2d2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(106, 512);
    ctx.lineTo(106, 502);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(106, 502);
    ctx.lineTo(118, 512);
    ctx.lineTo(106, 512);
    ctx.closePath();
    ctx.fill();
  }
  drawWren(ctx, state.wren.x, state.wren.y);
  if (state.lampLit) {
    drawBeam(ctx, TOWER.lens.x, TOWER.lens.y, SEA_BOAT.mastX, 405);
  }
  rain.draw(ctx, 0, time);
}

// --- scene 2: the rescue shore --------------------------------------------------

function drawScene2(ctx, game, bottom) {
  const { state, rain, time } = game;
  drawSky(ctx, time);
  drawSea(ctx, SHORE.seaTop, SHORE.sandTop);
  drawSand(ctx, SHORE.sandTop, bottom, [
    [420, 500, 60, 12], [520, 660, 80, 16], [980, 500, 70, 14],
  ]);
  // The lighthouse silhouette with its glowing window.
  const lh = SHORE.lighthouse;
  ctx.fillStyle = '#0a101c';
  ctx.fillRect(lh.x0, lh.y0, lh.x1 - lh.x0, lh.y1 - lh.y0);
  ctx.beginPath();
  ctx.moveTo(lh.x0 - 8, lh.y0);
  ctx.lineTo((lh.x0 + lh.x1) / 2, lh.y0 - 26);
  ctx.lineTo(lh.x1 + 8, lh.y0);
  ctx.closePath();
  ctx.fill();
  const win = SHORE.window;
  const halo = ctx.createRadialGradient(1120, 313, 6, 1120, 313, 90);
  halo.addColorStop(0, 'rgba(247, 201, 72, 0.8)');
  halo.addColorStop(1, 'rgba(247, 201, 72, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1120, 313, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.lensLit;
  ctx.fillRect(win.x0, win.y0, win.x1 - win.x0, win.y1 - win.y0);
  ctx.strokeStyle = COLORS.goldBright;
  ctx.lineWidth = 3;
  ctx.strokeRect(win.x0, win.y0, win.x1 - win.x0, win.y1 - win.y0);
  // On the late path, Mara's silhouette stands in the lit window.
  if (state.ending === 'late') {
    ctx.fillStyle = '#0a101c';
    ctx.beginPath();
    ctx.arc(1120, 306, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1106, 346);
    ctx.lineTo(1110, 318);
    ctx.lineTo(1130, 318);
    ctx.lineTo(1134, 346);
    ctx.closePath();
    ctx.fill();
  }
  // The beam, from the window down to the boat.
  drawBeam(ctx, 1120, 313, 230, 520);
  // The beached rescue boat, lanterns lit.
  const b = SHORE.boat;
  ctx.fillStyle = '#2e2118';
  ctx.beginPath();
  ctx.moveTo(b.x0, b.y0 + 20);
  ctx.lineTo(b.x1, b.y0 + 20);
  ctx.lineTo(b.x1 - 18, b.y1);
  ctx.lineTo(b.x0 + 18, b.y1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(b.mastX, b.y0 + 20);
  ctx.lineTo(b.mastX, b.mastTop);
  ctx.stroke();
  for (const lx of [b.x0 + 30, b.x1 - 30]) {
    const lg = ctx.createRadialGradient(lx, b.y0 + 8, 2, lx, b.y0 + 8, 26);
    lg.addColorStop(0, 'rgba(242, 181, 68, 0.7)');
    lg.addColorStop(1, 'rgba(242, 181, 68, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, b.y0 + 8, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.goldBright;
    ctx.beginPath();
    ctx.arc(lx, b.y0 + 8, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Footprints, rope coil, and — only where the sand runs to the strip —
  // shells and pebbles in the lower sand.
  ctx.fillStyle = '#4a3a28';
  for (const [x, y] of SHORE.footprints) {
    if (y > bottom - 8) continue;
    ellipse(ctx, x, y, 7, 4), ctx.fill();
  }
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 3;
  for (let r = 8; r <= 20; r += 6) {
    ctx.beginPath();
    ctx.arc(SHORE.coil.x, SHORE.coil.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (bottom === SCENE_BOTTOM_FULL) {
    for (const s of SHORE.shells) {
      if (s.kind === 'shell') {
        ctx.fillStyle = '#d8cbb2';
        ellipse(ctx, s.x, s.y, 9, 6), ctx.fill();
        ctx.strokeStyle = '#a89a7c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5, 0, Math.PI);
        ctx.stroke();
      } else if (s.kind === 'pebble') {
        ctx.fillStyle = '#8a8272';
        ellipse(ctx, s.x, s.y, 7, 5), ctx.fill();
      } else {
        ctx.fillStyle = '#c98a5a';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          const a2 = a + Math.PI / 5;
          ctx.lineTo(s.x + Math.cos(a) * 10, s.y + Math.sin(a) * 10);
          ctx.lineTo(s.x + Math.cos(a2) * 4, s.y + Math.sin(a2) * 4);
        }
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  drawWren(ctx, SHORE.wren.x, SHORE.wren.y);
  drawBram(ctx, SHORE.bram.x, SHORE.bram.y);
  if (state.ending !== 'late') drawMaraFigure(ctx, SHORE.mara.x, SHORE.mara.y);
  rain.draw(ctx, 0, time);
}

// --- title and end screens ------------------------------------------------------

function drawTitle(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(13, 20, 32, 0.32)';
  ctx.fillRect(0, 0, W, SCENE_BOTTOM_FULL);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText('THE LANTERN WIDOW', W / 2, 232);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(
    'A point-and-click tale of one storm, one lamp, and one widow who remembers.',
    W / 2,
    282,
  );
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to explore. Talk to Mara. Find the lens, find the oil, raise the lamp.', W / 2, 330);
  ctx.fillStyle = COLORS.goldPale;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— CLICK TO BEGIN —', W / 2, 420);
  ctx.restore();
}

function drawEndPanel(ctx, state) {
  const ending = state.ending || 'listened';
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  ctx.fillRect(0, END_PANEL.y0, W, END_PANEL.y1 - END_PANEL.y0);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, END_PANEL.y1 + 0.5);
  ctx.lineTo(W, END_PANEL.y1 + 0.5);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(
    ending === 'listened' ? LINES.endListenedTitle : LINES.endLateTitle,
    W / 2,
    62,
  );
  ctx.fillStyle = COLORS.text;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(
    ending === 'listened' ? LINES.endListenedQuote : LINES.endLateQuote,
    W / 2,
    105,
  );
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(endStatsText(state), W / 2, 140);
  ctx.fillStyle = COLORS.goldPale;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(
    ending === 'listened' ? LINES.endListenedLog : LINES.endLateLog,
    W / 2,
    170,
  );
  ctx.fillStyle = '#131c2a';
  rr(ctx, W / 2 - 100, 192, 200, 34, 6);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 1.5;
  rr(ctx, W / 2 - 100, 192, 200, 34, 6);
  ctx.stroke();
  ctx.fillStyle = COLORS.goldBright;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PLAY AGAIN', W / 2, 215);
  ctx.restore();
}

// --- the main draw --------------------------------------------------------------

export function draw(ctx, game) {
  const { state, dialogue } = game;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, 0, W, H);
  if (state.mode === 'title') {
    drawScene1(ctx, game, SCENE_BOTTOM_FULL);
    drawTitle(ctx, game);
  } else if (state.mode === 'play') {
    drawScene1(ctx, game, SCENE_BOTTOM_PLAY);
    drawHotspots(ctx, hotspotsFor(state));
    drawDialogueBox(ctx, dialogue);
  } else if (state.mode === 'shore') {
    drawScene2(ctx, game, SCENE_BOTTOM_PLAY);
    drawHotspots(ctx, hotspotsFor(state));
    drawDialogueBox(ctx, dialogue);
  } else if (state.mode === 'end') {
    drawScene2(ctx, game, SCENE_BOTTOM_FULL);
    drawEndPanel(ctx, state);
  }
  drawInventory(ctx, state);
}
