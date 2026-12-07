// The Lantern Widow — boot: size the canvas, build the game, read the
// staged-shot query if there is one, and start the loop.

import { W, H } from './config.js';
import { makeGame, handleClick, startLoop } from './engine.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const game = makeGame(canvas);
window.__game = game;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const name = applyShot(game, shot);
  game.shotName = name;
  // Staged shots are deterministic: the rain is seeded by the query.
  status.textContent = `The Lantern Widow, staged shot ${shot}`;
} else {
  status.textContent = 'The Lantern Widow: a point-and-click tale of one storm, one lamp, and one widow who remembers.';
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((ev.clientX - rect.left) / rect.width) * W;
  const py = ((ev.clientY - rect.top) / rect.height) * H;
  handleClick(game, px, py, performance.now());
  status.textContent = `Objective: ${game.state.objective}`;
});

canvas.addEventListener('keydown', (ev) => {
  if (ev.key === ' ' || ev.key === 'Enter') {
    ev.preventDefault();
    handleClick(game, W / 2, 650, performance.now());
  }
  if (ev.key === 'r' || ev.key === 'R') {
    location.reload();
  }
});

startLoop(game);
