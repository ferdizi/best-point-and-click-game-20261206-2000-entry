// The Lantern Widow — engine: the loop, the input, and what a click does.
// Click-to-walk answers at once, a click on a hotspot answers back at once,
// and the dialogue never leaves the player waiting: every action is one
// click, one visible answer.

import { W, H, WREN_DOOR, LINES, SHORE } from './config.js';
import { makeState, startClock, tickClock, endClock, inventoryItems, objectiveFor } from './state.js';
import { makeDialogue, say, queueLine, tickDialogue, clickDialogue, dialogueOpen } from './dialogue.js';
import { hotspotsFor, hotspotAt, checkChipPlacement } from './hotspots.js';
import { makeRain } from './random.js';
import { draw } from './paint.js';
import { sfx } from './audio.js';

export function makeGame(canvas) {
  const ctx = canvas.getContext('2d');
  const state = makeState();
  const dialogue = makeDialogue();
  const rain = makeRain(7, 90, W, H);
  const game = {
    canvas, ctx, state, dialogue, rain,
    time: 0, last: 0, staged: false,
    chipIssues: [],
  };
  // The label-placement check runs on the states the screenshots stage.
  game.checkChips = () => {
    const issues = [];
    const s1 = { ...state, lampLit: true };
    issues.push(...checkChipPlacement(hotspotsFor(s1)).map((m) => `scene1+lit: ${m}`));
    const s2 = { ...state, scene: 2, ending: 'listened' };
    issues.push(...checkChipPlacement(hotspotsFor(s2)).map((m) => `scene2: ${m}`));
    const s2late = { ...state, scene: 2, ending: 'late' };
    issues.push(...checkChipPlacement(hotspotsFor(s2late)).map((m) => `scene2-late: ${m}`));
    game.chipIssues = issues;
    return issues;
  };
  return game;
}

function refreshObjective(state) {
  state.objective = objectiveFor(state);
}

// --- the puzzle: what each hotspot does --------------------------------------

function useItemOn(state, dialogue, itemId, hsId) {
  // Returns true when the click did something.
  if (hsId === 'winch' && itemId === 'crank' && !state.winchRaised) {
    state.winchRaised = true;
    state.selected = null;
    sfx.ratchet();
    say(dialogue, 'wren', LINES.wrenWinch);
    return true;
  }
  if (hsId === 'lamp' && itemId === 'shard' && state.winchRaised && !state.lensFitted) {
    state.lensFitted = true;
    state.selected = null;
    sfx.clunk();
    say(dialogue, 'wren', LINES.wrenLens);
    return true;
  }
  if (hsId === 'lamp' && itemId === 'oil' && state.lensFitted && !state.lampLit) {
    state.lampLit = true;
    state.selected = null;
    sfx.beam();
    say(dialogue, 'wren', LINES.wrenLit);
    queueLine(dialogue, 'mara', LINES.maraAfterLamp);
    return true;
  }
  return false;
}

function clickHotspot(game, hs) {
  const { state, dialogue } = game;
  if (hs.id === 'mara') {
    state.talkedToMara = true;
    if (!state.talkedFirst && !state.hasShard && !state.hasOil) state.talkedFirst = true;
    sfx.blip();
    say(dialogue, 'mara', state.winchRaised ? LINES.maraAfterWinch : LINES.maraHint);
    return;
  }
  if (hs.id === 'nest' && !state.hasShard) {
    state.hasShard = true;
    sfx.take();
    say(dialogue, 'wren', LINES.wrenShard);
    return;
  }
  if (hs.id === 'pool' && !state.hasOil) {
    state.hasOil = true;
    state.poolDisturbed = true;
    sfx.take();
    say(dialogue, 'wren', LINES.wrenOil);
    return;
  }
  if (hs.id === 'pool' && state.poolDisturbed && !state.hasCrank) {
    state.hasCrank = true;
    sfx.take();
    say(dialogue, 'wren', LINES.wrenCrank);
    return;
  }
  if (hs.id === 'winch') {
    if (state.selected === 'crank') {
      useItemOn(state, dialogue, 'crank', 'winch');
    } else if (!state.winchRaised) {
      sfx.blip();
      say(dialogue, 'wren', 'Rusted solid. It needs its crank handle first.');
    } else {
      sfx.blip();
      say(dialogue, 'wren', 'The chain holds the lens up high now.');
    }
    return;
  }
  if (hs.id === 'lamp') {
    if (state.selected) {
      if (!useItemOn(state, dialogue, state.selected, 'lamp')) {
        sfx.blip();
        say(dialogue, 'wren', 'That does not belong on the lamp.');
      }
    } else if (!state.lampLit) {
      sfx.blip();
      say(dialogue, 'wren', 'The great lamp, dark. It needs its lens, and oil.');
    }
    return;
  }
  if (hs.id === 'shorepath') {
    goShore(game);
    return;
  }
  if (hs.id === 'boat') {
    if (state.bramSpoken) {
      goEnd(game);
    } else {
      sfx.blip();
      say(dialogue, 'wren', LINES.boatWaiting);
    }
    return;
  }
  if (hs.id === 'bram') {
    sfx.blip();
    if (!state.bramSpoken) {
      state.bramSpoken = true;
      say(dialogue, 'bram', LINES.bramGreeting);
    } else {
      say(dialogue, 'bram', state.talkedFirst ? LINES.bramListened : LINES.bramLate);
    }
    return;
  }
  if (hs.id === 'mara2') {
    sfx.blip();
    say(dialogue, 'mara', LINES.maraShore);
    return;
  }
  if (hs.id === 'window') {
    sfx.blip();
    say(dialogue, 'wren', 'Her window burns all night. The keeper never leaves the tower.');
    return;
  }
  // A look at anything else: a one-line answer, never silence.
  sfx.blip();
  say(dialogue, 'wren', 'Nothing more here.');
}

function goShore(game) {
  const { state, dialogue } = game;
  state.scene = 2;
  state.mode = 'shore';
  state.wren.x = SHORE.wren.x;
  sfx.waves();
  refreshObjective(state);
  say(dialogue, 'bram', LINES.bramGreeting);
}

export function goEnd(game) {
  const { state, dialogue } = game;
  state.ending = state.talkedFirst ? 'listened' : 'late';
  state.logbook = state.ending === 'listened';
  state.mode = 'end';
  state.endStats = endClock(state);
  dialogue.current = null;
  refreshObjective(state);
}

// --- input ---------------------------------------------------------------------

function inventorySlotAt(state, px, py) {
  if (py < 728 || py > 784) return -1;
  const slotW = 150;
  const gap = 12;
  const totalW = 4 * slotW + 3 * gap;
  const x0 = (W - totalW) / 2;
  const i = Math.floor((px - x0) / (slotW + gap));
  if (i < 0 || i > 3) return -1;
  const within = px - x0 - i * (slotW + gap);
  if (within < 0 || within > slotW) return -1;
  return i;
}

export function handleClick(game, px, py, nowMs) {
  const { state, dialogue } = game;
  startClock(state, nowMs);
  state.clicks++;
  // Title screen: any click begins.
  if (state.mode === 'title') {
    state.mode = 'play';
    sfx.blip();
    say(dialogue, 'mara', LINES.maraOpening);
    refreshObjective(state);
    return;
  }
  // End screen: PLAY AGAIN restarts.
  if (state.mode === 'end') {
    if (px >= W / 2 - 100 && px <= W / 2 + 100 && py >= 192 && py <= 226) {
      restart(game);
    }
    return;
  }
  // Dialogue box first: a click completes or advances the line.
  if (dialogueOpen(dialogue) && py >= 600 && py <= 706) {
    clickDialogue(dialogue);
    return;
  }
  // Inventory strip: select an object.
  const slot = inventorySlotAt(state, px, py);
  if (slot >= 0) {
    const items = inventoryItems(state);
    const item = items[slot];
    if (item && !item.used) {
      state.selected = state.selected === item.id ? null : item.id;
      sfx.blip();
    }
    return;
  }
  // Hotspots.
  const hs = hotspotAt(hotspotsFor(state), px, py);
  if (hs) {
    // Walk to the hotspot first, then act at once on arrival.
    state.wren.targetX = hs.id === 'shorepath' ? 120 : hs.rect.x + hs.rect.w / 2;
    state.pendingHotspot = hs;
    return;
  }
  // Empty ground: walk there.
  state.wren.targetX = px;
  state.pendingHotspot = null;
}

export function restart(game) {
  const { state, dialogue } = game;
  const fresh = makeState();
  Object.assign(state, fresh);
  dialogue.current = null;
  dialogue.queue = [];
  state.mode = 'title';
  refreshObjective(state);
}

// --- the loop ---------------------------------------------------------------------

export function tick(game, nowMs, dt) {
  const { state, dialogue } = game;
  tickClock(state, nowMs);
  tickDialogue(dialogue, dt);
  // Walk toward the target; on arrival, act on the pending hotspot at once.
  const w = state.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    const step = 520 * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.targetX = null;
      if (state.pendingHotspot) {
        const hs = state.pendingHotspot;
        state.pendingHotspot = null;
        clickHotspot(game, hs);
        refreshObjective(state);
      }
    } else {
      w.x += Math.sign(dx) * step;
    }
  }
  game.time += dt;
}

export function startLoop(game) {
  const loop = (nowMs) => {
    const dt = Math.min(0.05, (nowMs - game.last) / 1000 || 0.016);
    game.last = nowMs;
    tick(game, nowMs, dt);
    draw(game.ctx, game);
    requestAnimationFrame(loop);
  };
  game.last = performance.now();
  requestAnimationFrame(loop);
}
