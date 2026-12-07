// The Lantern Widow — staged states: the exact game states the screenshots
// are taken from, reached through ?shot=<name>&seed=<n>. A staged state is a
// real state of the real game (no special rendering path), with the dialogue
// shown whole and the rain seeded, so the shot is stable run to run.

import { WREN_DOOR, LINES, SHORE } from './config.js';
import { say } from './dialogue.js';
import { objectiveFor } from './state.js';

// Apply a staged state to a fresh game. Returns the shot's file name.
export function applyShot(game, name) {
  const { state, dialogue } = game;
  game.staged = true;
  if (name === 'start') {
    state.mode = 'title';
    state.objective = objectiveFor(state);
    return '2-start.jpg';
  }
  if (name === 'cover') {
    state.mode = 'play';
    state.hasShard = true;
    state.hasOil = true;
    state.hasCrank = true;
    state.poolDisturbed = true;
    state.wren.x = 640;
    state.wren.y = 530;
    say(dialogue, 'mara', LINES.maraOpening, true);
    state.objective = 'Fit the crank to the winch.';
    return '1-cover.jpg';
  }
  if (name === 'solve') {
    state.mode = 'play';
    state.hasShard = true;
    state.hasOil = true;
    state.hasCrank = true;
    state.poolDisturbed = true;
    state.winchRaised = true;
    state.lensFitted = true;
    state.lampLit = true;
    state.wren.x = WREN_DOOR.x;
    state.wren.y = WREN_DOOR.y;
    say(dialogue, 'wren', LINES.wrenLit, true);
    state.objective = 'Follow the light down to the shore.';
    return '3-solve.jpg';
  }
  if (name === 'end') {
    stageEnd(game, 'listened');
    return '4-end.jpg';
  }
  if (name === 'endlate') {
    stageEnd(game, 'late');
    return 'end-late.jpg';
  }
  // Unknown shot: the title screen.
  state.mode = 'title';
  return '2-start.jpg';
}

function stageEnd(game, ending) {
  const { state } = game;
  state.mode = 'end';
  state.scene = 2;
  state.hasShard = true;
  state.hasOil = true;
  state.hasCrank = true;
  state.poolDisturbed = true;
  state.winchRaised = true;
  state.lensFitted = true;
  state.lampLit = true;
  state.ending = ending;
  state.talkedFirst = ending === 'listened';
  state.bramSpoken = true;
  state.logbook = ending === 'listened';
  state.endStats = {
    // Measured from the real CDP playthroughs (7 Dec, drive.mjs play):
    // listened 18.54 s / 39 clicks, late 15.14 s / 33 clicks.
    seconds: ending === 'listened' ? 18.54 : 15.14,
    clicks: ending === 'listened' ? 39 : 33,
  };
  state.objective = 'The light is back.';
  game.dialogue.current = null;
}

// The shot names the dossier takes, in order (the first by name is the cover).
export const SHOT_ORDER = ['cover', 'start', 'solve', 'end'];
