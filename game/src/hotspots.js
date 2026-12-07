// The Lantern Widow — hotspots: what can be clicked, where it is, and what
// its label chip says. A chip is the small gold-bordered label above (or at
// the top inside) a hotspot's dashed outline. The placement check below
// proves, from the same geometry the painter uses, that no chip sits inside
// another hotspot's outline, no two chips overlap, and no chip leaves the
// canvas or crowds the frame edge.

import { TOWER, POOL, NEST, SHORE } from './config.js';

export const CHIP_H = 22;
export const CHIP_MIN_TOP = 8; // no chip may start closer to the frame top than this

export function chipWidth(label) {
  return Math.ceil(16 + label.length * 8.2);
}

// A chip rect for a label over a hotspot rect: centred on the rect, sitting
// above it. `inside` puts the chip at the top inside the rect instead
// (tower rooms, where the room above belongs to another hotspot).
export function chipFor(rect, label, inside = false) {
  const w = chipWidth(label);
  const cx = rect.x + rect.w / 2;
  const x = Math.max(4, Math.min(1276 - w, Math.round(cx - w / 2)));
  const y = inside ? rect.y + 6 : rect.y - CHIP_H - 8;
  return { x, y, w, h: CHIP_H };
}

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function hotspotAt(hotspots, px, py) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    if (pointInRect(px, py, hotspots[i].rect)) return hotspots[i];
  }
  return null;
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

// The placement check. `items` are { id, rect, chip } with chip rects from
// chipFor. Returns an array of issue strings; empty means clean.
export function checkChipPlacement(items) {
  const issues = [];
  for (const it of items) {
    const c = it.chip;
    if (c.y < CHIP_MIN_TOP) issues.push(`${it.id}: chip top ${c.y}px from the frame edge (min ${CHIP_MIN_TOP})`);
    if (c.x < 4 || c.x + c.w > 1276 || c.y + c.h > 796) {
      issues.push(`${it.id}: chip leaves the canvas (${c.x},${c.y},${c.w}x${c.h})`);
    }
    for (const other of items) {
      if (other === it) continue;
      if (rectsOverlap(c, other.rect)) {
        issues.push(`${it.id}: chip sits inside ${other.id}'s outline`);
      }
    }
    for (const other of items) {
      if (other === it) continue;
      if (other.id < it.id && rectsOverlap(c, other.chip)) {
        issues.push(`${it.id}: chip overlaps ${other.id}'s chip`);
      }
    }
  }
  return issues;
}

// Hotspots of the lighthouse scene (scene 1). `flags` gates which show.
export function scene1Hotspots(state) {
  const list = [];
  const lens = TOWER.lens;
  const lampRect = { x: lens.x - 48, y: lens.y - 48, w: 96, h: 96 };
  list.push({
    id: 'lamp', verb: 'Look', label: 'Great lamp', rect: lampRect,
    chip: chipFor(lampRect, 'Look — Great lamp'),
  });
  const maraRect = { x: TOWER.maraRoom.x0 + 32, y: TOWER.maraRoom.y0, w: 190, h: TOWER.maraRoom.y1 - TOWER.maraRoom.y0 };
  list.push({
    id: 'mara', verb: 'Talk', label: 'Mara', rect: maraRect,
    chip: chipFor(maraRect, 'Talk — Mara', true),
  });
  const winchRect = { x: TOWER.winchRoom.x0 + 32, y: TOWER.winchRoom.y0, w: 190, h: TOWER.winchRoom.y1 - TOWER.winchRoom.y0 };
  list.push({
    id: 'winch', verb: 'Look', label: 'Rusted winch', rect: winchRect,
    chip: chipFor(winchRect, 'Look — Rusted winch', true),
  });
  const nestRect = { x: NEST.ledge.x0, y: NEST.ledge.y0 - 45, w: NEST.ledge.x1 - NEST.ledge.x0, h: 85 };
  list.push({
    id: 'nest', verb: 'Look', label: 'Gull nest', rect: nestRect,
    chip: chipFor(nestRect, 'Look — Gull nest'),
  });
  const poolRect = { x: POOL.x - 88, y: POOL.y - 33, w: 176, h: 66 };
  list.push({
    id: 'pool', verb: 'Look', label: 'Tide pool', rect: poolRect,
    chip: chipFor(poolRect, 'Look — Tide pool'),
  });
  if (state.lampLit) {
    const pathRect = { x: 10, y: 490, w: 190, h: 110 };
    list.push({
      id: 'shorepath', verb: 'Walk', label: 'Shore path', rect: pathRect,
      chip: chipFor(pathRect, 'Walk — Shore path'),
    });
  }
  return list;
}

// Hotspots of the rescue shore (scene 2).
export function scene2Hotspots(state) {
  const list = [];
  const boatRect = { x: SHORE.boat.x0, y: SHORE.boat.mastTop, w: SHORE.boat.x1 - SHORE.boat.x0, h: SHORE.boat.y1 - SHORE.boat.mastTop };
  list.push({
    id: 'boat', verb: 'Look', label: 'Rescue boat', rect: boatRect,
    chip: chipFor(boatRect, 'Look — Rescue boat'),
  });
  const bramRect = { x: SHORE.bram.x - 40, y: 480, w: 80, h: 120 };
  list.push({
    id: 'bram', verb: 'Talk', label: 'Bram', rect: bramRect,
    chip: chipFor(bramRect, 'Talk — Bram'),
  });
  if (state.ending !== 'late') {
    const maraRect = { x: SHORE.mara.x - 40, y: 480, w: 80, h: 120 };
    list.push({
      id: 'mara2', verb: 'Talk', label: 'Mara', rect: maraRect,
      chip: chipFor(maraRect, 'Talk — Mara'),
    });
  }
  const winRect = { x: SHORE.window.x0, y: SHORE.window.y0, w: SHORE.window.x1 - SHORE.window.x0, h: SHORE.window.y1 - SHORE.window.y0 };
  list.push({
    id: 'window', verb: 'Look', label: "Keeper's window", rect: winRect,
    chip: chipFor(winRect, "Look — Keeper's window"),
  });
  return list;
}

export function hotspotsFor(state) {
  return state.scene === 1 ? scene1Hotspots(state) : scene2Hotspots(state);
}
