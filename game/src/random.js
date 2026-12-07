// The Lantern Widow — deterministic randomness. Every random value the game
// uses comes from a seeded stream, never Math.random, so staged screenshots
// are stable run to run.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A rain stream: a fixed set of drops that loop forever, driven by a counter
// so the same frame always draws the same drops.
export function makeRain(seed, count, width, height) {
  const rnd = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < count; i++) {
    drops.push({
      x: rnd() * width,
      y: rnd() * height,
      len: 10 + rnd() * 14,
      speed: 420 + rnd() * 260,
      drift: -30 - rnd() * 40,
    });
  }
  return {
    draw(ctx, dt, time) {
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 205, 225, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        const y = ((d.y + time * d.speed) % (height + 40)) - 20;
        const x = d.x + d.drift * (time % 7);
        ctx.moveTo(x, y);
        ctx.lineTo(x + d.len * 0.12, y + d.len);
      }
      ctx.stroke();
      ctx.restore();
    },
  };
}
