// The Lantern Widow — game state: the machine the whole game runs on.
// One object holds the scene, the flags, the inventory, the walker and the
// clock. Nothing here draws or listens; engine.js drives it, paint.js reads it.

import { WREN_START, formatClock, END_STATS } from './config.js';

export function makeState() {
  return {
    mode: 'title', // 'title' | 'play' | 'shore' | 'end'
    scene: 1, // 1 = lighthouse, 2 = rescue shore
    talkedFirst: false,
    talkedToMara: false,
    bramSpoken: false,
    hasShard: false,
    hasOil: false,
    hasCrank: false,
    poolDisturbed: false,
    winchRaised: false,
    lensFitted: false,
    lampLit: false,
    logbook: false,
    ending: null, // 'listened' | 'late'
    selected: null, // inventory id currently selected, or null
    wren: { x: WREN_START.x, y: WREN_START.y, targetX: null },
    pendingHotspot: null,
    clicks: 0,
    startedAt: null, // performance.now() of the first click, ms
    elapsed: 0, // seconds, frozen at the end
    dialogue: null, // { speaker, text, shown, done } or null
    objective: 'The lamp needs its lens.',
    endStats: null, // { seconds, clicks } baked into the end screen
  };
}

export function startClock(state, nowMs) {
  if (state.startedAt === null) state.startedAt = nowMs;
}

export function tickClock(state, nowMs) {
  if (state.startedAt !== null) state.elapsed = (nowMs - state.startedAt) / 1000;
}

export function endClock(state) {
  return { seconds: state.elapsed, clicks: state.clicks };
}

// The inventory, in display order: carried items first, then used ones.
export function inventoryItems(state) {
  const out = [];
  if (state.hasShard) out.push({ id: 'shard', used: state.lensFitted });
  if (state.hasOil) out.push({ id: 'oil', used: state.lampLit });
  if (state.hasCrank) out.push({ id: 'crank', used: state.winchRaised });
  if (state.logbook) out.push({ id: 'logbook', used: false });
  return out;
}

export function objectiveFor(state) {
  if (state.mode === 'end') return 'The light is back.';
  if (state.mode === 'shore') {
    return state.bramSpoken ? 'Climb aboard the rescue boat.' : 'Talk to Bram, the boatman.';
  }
  if (state.lampLit) return 'Follow the light down to the shore.';
  if (state.lensFitted) return 'Pour the oil into the lamp.';
  if (state.winchRaised) return 'Fit the lens into the lamp.';
  if (state.hasCrank) return 'Fit the crank to the winch.';
  if (state.poolDisturbed) return 'Take the crank from the pool.';
  if (state.hasOil) return 'Check the tide pool again.';
  if (state.hasShard) return 'Find the oil for the lamp.';
  return 'The lamp needs its lens.';
}

export function endStatsText(state) {
  const stats = state.endStats || END_STATS[state.ending] || { seconds: 0, clicks: 0 };
  return `The lamp is lit in ${formatClock(stats.seconds)}, ${stats.clicks} clicks.`;
}
