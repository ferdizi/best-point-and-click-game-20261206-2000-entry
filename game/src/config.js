// The Lantern Widow — configuration: every number, colour, line of dialogue
// and puzzle fact the game needs, in one place. No logic lives here.

export const W = 1280;
export const H = 800;

// Layout: the painted scene, the dialogue box and the inventory strip.
export const SCENE_BOTTOM_PLAY = 600; // scene ends here while a dialogue box shows
export const SCENE_BOTTOM_FULL = 712; // scene extends here on title / end screens
export const DIALOGUE_TOP = 600;
export const DIALOGUE_H = 106;
export const INVENTORY_TOP = 712;
export const INVENTORY_H = 88;

export const COLORS = {
  skyTop: '#0b1526',
  skyMid: '#12233a',
  skyLow: '#1d3a4d',
  horizonGold: '#c8922e',
  sea: '#16384a',
  seaLine: '#2e5f74',
  sand: '#7a6a4d',
  sandDark: '#6b5c42',
  towerWall: '#8a7a5e',
  towerWallDark: '#6e6046',
  towerRoof: '#4a3a28',
  lampRoom: '#10151f',
  lensDark: '#1d2f42',
  lensLit: '#f7c948',
  gold: '#c8922e',
  goldBright: '#f2b544',
  goldPale: '#e8c97a',
  ink: '#0d1420',
  panel: '#0d1420',
  panelLine: '#c8922e',
  text: '#e8e2d2',
  textDim: '#9aa78f',
  maraPurple: '#6b4a8a',
  wrenTeal: '#2e7f7a',
  bramBrown: '#6b4a2e',
  skin: '#e8c39a',
  hairWhite: '#e8e4da',
};

export const WALK_SPEED = 520; // px per second

// The tower (scene 1, right side). The roof peak sits 26px below the frame
// top so the "Look — Great lamp" chip has clear margin from the edge.
export const TOWER = {
  x0: 960,
  x1: 1280,
  roofPeak: { x: 1120, y: 26 },
  roofEavesY: 58,
  lampRoom: { x0: 968, y0: 58, x1: 1272, y1: 182 },
  lens: { x: 1120, y: 120, r: 48 },
  maraRoom: { x0: 968, y0: 186, x1: 1272, y1: 332 },
  mara: { x: 1065, headY: 250 },
  winchRoom: { x0: 968, y0: 336, x1: 1272, y1: 488 },
  wheel: { x: 1065, y: 412, r: 52 },
  door: { x0: 1010, y0: 488, x1: 1130, y1: 600 },
  chainX: 1216,
  pulley: { x: 1216, y: 120 },
};

// The tide pool, the gull nest, the shore path, the sea boat (scene 1).
export const POOL = { x: 830, y: 545, rx: 88, ry: 26 };
export const NEST = { ledge: { x0: 770, y0: 395, x1: 960, y1: 432 }, x: 860, y: 402 };
export const GULLS = [
  { x: 828, y: 388 },
  { x: 892, y: 388 },
];
export const SEA_BOAT = { x0: 150, y0: 395, x1: 290, y1: 428, mastX: 220, mastTop: 350 };
export const WREN_START = { x: 640, y: 530 };
export const WREN_DOOR = { x: 990, y: 545 }; // clears the pool hotspot rect (ends x 918)

// The rescue shore (scene 2).
export const SHORE = {
  seaTop: 250,
  sandTop: 470,
  lighthouse: { x0: 1070, y0: 240, x1: 1200, y1: 470 },
  window: { x0: 1100, y0: 280, x1: 1140, y1: 346 },
  boat: { x0: 120, y0: 500, x1: 340, y1: 572, mastX: 230, mastTop: 440 },
  coil: { x: 870, y: 580 },
  wren: { x: 520, y: 560 },
  bram: { x: 620, y: 560 },
  mara: { x: 740, y: 560 },
  footprints: [
    [400, 580], [440, 590], [480, 584], [520, 590], [560, 586], [600, 590],
    [640, 588], [680, 590], [720, 588],
  ],
  shells: [
    { x: 300, y: 650, kind: 'shell' },
    { x: 980, y: 660, kind: 'shell' },
    { x: 1120, y: 640, kind: 'shell' },
    { x: 450, y: 680, kind: 'pebble' },
    { x: 760, y: 650, kind: 'pebble' },
    { x: 1050, y: 690, kind: 'pebble' },
    { x: 620, y: 670, kind: 'star' },
  ],
};

// The end panel (top band on the end screen).
export const END_PANEL = { y0: 0, y1: 238 };

// Items: the three things Wren carries, in inventory order.
export const ITEMS = [
  { id: 'shard', name: 'Lens shard', use: 'lamp cradle', glyph: 'shard' },
  { id: 'oil', name: 'Oil tin', use: 'lamp oil', glyph: 'oil' },
  { id: 'crank', name: 'Crank handle', use: 'winch crank', glyph: 'crank' },
  { id: 'logbook', name: "Keeper's logbook", use: 'every ship she saved', glyph: 'book' },
];

// Dialogue: every line the game speaks, keyed by moment.
export const LINES = {
  maraOpening:
    "You came back? Most don't. The gulls took my lens — their nest is on the ledge. And the lamp is dry. Check the tide pool. The winch crank slipped into the pool years ago.",
  maraHint:
    "The winch is rusted solid. Its crank went over the side years ago — I saw it glint in the tide pool once, when the water went still.",
  maraAfterWinch:
    "You freed it. The chain still remembers its work — raise the lens, and the lamp can hold it.",
  maraAfterLamp:
    "There she burns. Follow the light down to the shore, Wren. The boat will be waiting.",
  maraLate:
    "The lamp is lit, and the keeper stays with it.",
  wrenShard: 'A brass lens shard, still warm from the gulls. It fits the lamp cradle.',
  wrenOil: 'Whale-oil, thick and dark. Enough to light the lamp.',
  wrenPoolDisturbed: 'The water goes still. Something metal glints in the rocks.',
  wrenCrank: 'The crank handle! Rusted, but whole. It belongs on the winch.',
  wrenWinch: 'The winch turns — the chain climbs, and the lens rises into the lamp room.',
  wrenLens: 'The shard seats into the cradle with a soft click.',
  wrenLit: 'Oil hisses. The lamp catches — the beam cuts the storm!',
  wrenShore: 'The beam points the way. Down the shore path.',
  bramGreeting: 'Bram, the boatman: "Saw your light from the point. Thought the old keeper had finally gone dark."',
  bramListened: 'Bram, the boatman: "She came down herself. First time in years anyone here was worth waving at."',
  bramLate: 'Bram, the boatman: "She never leaves the tower. The light is her way of saying goodbye."',
  maraShore: "Mara: 'Go on, then. The sea is kinder than the storm was.'",
  boatWaiting: 'The rescue boat, beached and waiting. Bram stands beside it.',
  endListenedTitle: 'SHE CAME DOWN TO WAVE',
  endListenedQuote: '"You listened. Most don\'t." Mara smiles for the first time in years.',
  endListenedLog: "Mara pressed the keeper's logbook into Wren's hands before the boat left.",
  endLateTitle: 'THE LIGHT KEEPS HER',
  endLateQuote: '"The lamp is lit, and the keeper stays with it." The boat leaves without a wave.',
  endLateLog: 'Her window burns all night, and the shore keeps its secret.',
};

// End-screen stats, measured from real playthroughs and baked in after the
// runs (never invented): { seconds, clicks } per ending.
export const END_STATS = {
  listened: { seconds: 0, clicks: 0 },
  late: { seconds: 0, clicks: 0 },
};

export function formatClock(totalSeconds) {
  const s = Math.round(totalSeconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
