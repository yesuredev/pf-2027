// Match-local tendencies bias the recovery position around the T.
export function recover(history) {
  if (history.length < 4) return [220, 360];
  const mean = history.reduce((v, p) => v + p.x, 0) / history.length;
  const short = history.filter((p) => p.y < 150).length / history.length;
  return [220 + (mean - 220) * 0.38, 360 - 92 * short];
}

// Compare direct and side-wall paths to the same target using unfolded court coordinates.
export function attack(g, travel) {
  const b = g.ball,
    a = g.p[0];
  const prediction = a.x + g.playerVX * (g.cooldown ? 0.42 : 0.26);
  const target = prediction < 220 ? 405 : 35;
  const direct = (target - b.x) / travel;
  const banks = [-target, 880 - target]
    .map((x) => (x - b.x) / travel)
    .filter(
      (k) => Math.abs(k) < 1.18 && (b.x + k * b.y < 0 || b.x + k * b.y > 440),
    );
  if (banks.length && Math.random() < (g.cooldown ? 0.63 : 0.41))
    return banks[0];
  return Math.max(-1.08, Math.min(1.08, direct));
}

export function intercept(b, fold) {
  // Earliest descending contact below racket height, after the front wall.
  const disc = b.vz * b.vz - 980 * 76;
  const t = Math.min(
    b.flight,
    Math.max(b.y / -b.vy + 0.04, disc > 0 ? (b.vz + Math.sqrt(disc)) / 490 : 0),
  );
  return { x: fold(b.x + b.vx * t), y: (t * -b.vy - b.y) * b.rebound, time: t };
}

export function pursue(g, dt, move, chasing) {
  const c = g.p[1],
    b = g.ball;
  let [x, y] = g.home;
  if (chasing) {
    const target = b.age < b.cut.time ? b.cut : b;
    x = target.x + g.error;
    y = target.y + 8;
  }
  const distance = Math.hypot(x - c.x, y - c.y);
  if (
    chasing &&
    !c.run &&
    !c.rest &&
    distance > 135 &&
    distance > 195 * (b.cut.time - b.age)
  ) {
    c.run = 3;
  }
  if (c.run > 0) {
    c.run = Math.max(0, c.run - dt);
    if (!c.run) c.rest = 3;
  } else c.rest = Math.max(0, c.rest - dt);
  c.sprint = c.run ? Math.min(1, 3 - c.run) : 0;
  const dx = x - c.x,
    dy = y - c.y;
  c.motion = c.run && distance > 6 ? Math.atan2(dy, dx) : null;
  const step = 410 * (1 + 0.4 * c.sprint) * dt;
  c.stride += Math.min(step, distance) * 0.092;
  move(c, dx, dy, step);
}
