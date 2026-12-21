import { recover, attack, intercept, pursue } from "./hell.js";
const clamp = (v, l, h) => Math.max(l, Math.min(v, h));
const fold = (x) => 440 - Math.abs((((x % 880) + 880) % 880) - 440);
const profiles = [
  [166, 0.35, 96],
  [244, 0.2, 88],
  [318, 0.1, 58],
  [410, 0.03, 15],
];
export function game(level = 1) {
  const g = { level, score: [0, 0], server: 0, phase: "ready", paused: false };
  const hell = level === 3;
  const history = [];
  function setup() {
    g.playerVX = 0;
    g.home = recover(history);
    g.p = [
      { x: 76, y: 427 },
      { x: 364, y: 427, run: 0, rest: 0, stride: 0, motion: null },
    ];
    g.turn = g.server;
    g.ball = { x: g.p[g.turn].x + 32, y: 406, z: 18 };
    g.rally = 0;
    g.rings = [];
    g.aim = 0;
    g.motion = null;
    g.lastMove = null;
    g.tap = null;
    g.trail = [];
    g.clock = 0;
    g.buffer = 0;
    g.target = null;
    g.pending = null;
    g.dropMode = false;
    g.held = false;
    g.charge = 0;
    g.cpuPower = false;
    g.reach = false;
  }
  function resetSprint() {
    g.sprint = 0;
    g.runLeft = 0;
    g.cooldown = 0;
    g.stride = 0;
    g.lastMove = null;
    g.motion = null;
  }
  resetSprint();
  g.startRun = () => {
    if (g.phase !== "play" || g.paused || g.runLeft || g.cooldown) return;
    g.runLeft = 3;
    g.lastMove = null;
  };
  g.moveDown = (code, ms) => {
    if (
      g.paused ||
      g.phase !== "play" ||
      g.runLeft ||
      g.cooldown ||
      !["KeyW", "KeyA", "KeyS", "KeyD", "Pad"].includes(code)
    )
      return;
    if (g.lastMove?.code === code && ms - g.lastMove.ms <= 250) {
      g.startRun();
    } else g.lastMove = { code, ms };
  };
  function tickSprint(dt) {
    if (g.runLeft > 0) {
      g.runLeft = Math.max(0, g.runLeft - dt);
      if (g.runLeft < 1e-8) {
        g.runLeft = 0;
        g.cooldown = 3;
      }
    } else if (g.cooldown > 0) {
      g.cooldown = Math.max(0, g.cooldown - dt);
      if (g.cooldown < 1e-8) g.cooldown = 0;
    }
    g.sprint = g.runLeft ? Math.min(1, 3 - g.runLeft) : 0;
  }
  setup();
  g.charging = () =>
    g.held && (g.phase === "ready" || (g.phase === "play" && !g.turn));
  g.fill = () => clamp(g.charge / 1.1, 0, 1);
  g.dropMode = false;
  g.timed = () =>
    g.charging() &&
    g.rally > 0 &&
    !g.dropMode &&
    g.charge >= 0.55 - 1e-8 &&
    g.charge <= 0.75 + 1e-8;
  g.press = (drop = false) => {
    if (g.paused || g.phase === "over") return g.hit();
    if (g.phase === "ready" || g.phase === "play") {
      g.dropMode = drop;
      g.held = true;
      g.charge = 0;
      g.buffer = 0;
    }
  };
  // Only a short tap waits for a second press. Preserve contact
  // during that interval so a valid last-frame return cannot become a miss.
  function finishTap(drop) {
    const tap = g.tap;
    g.tap = null;
    const shot = { dir: tap.dir, fill: tap.fill, drop };
    if (g.reach) strike(shot.dir, shot);
    else {
      g.pending = shot;
      g.buffer = 0.24 - (g.clock - tap.start);
    }
  }
  g.spaceDown = (dir = 0) => {
    if (g.tap && dir) g.tap.dir = dir;
    if (g.tap) return finishTap(true);
    g.press();
  };
  g.spaceUp = (dir = 0) => {
    if (g.held && g.charging() && g.rally && g.charge <= 0.16) {
      const fill = g.fill();
      g.cancel();
      g.tap = { dir, fill, start: g.clock };
    } else g.release(dir);
  };
  g.cancel = () => {
    g.tap = null;
    g.pending = null;
    g.dropMode = false;
    g.held = false;
    g.charge = 0;
    g.buffer = 0;
  };
  g.release = (dir = 0) => {
    if (!g.held) return;
    const shot = {
      dir,
      fill: g.fill(),
      drop: g.dropMode && g.rally > 0,
      perfect: g.timed() && g.reach,
    };
    g.cancel();
    if (!g.paused && (g.phase === "ready" || (g.phase === "play" && !g.turn))) {
      if (g.phase === "ready" || g.reach) return strike(dir, shot);
      g.pending = shot;
      g.hit(dir);
    }
  };
  g.volleyIncoming = () =>
    g.phase === "play" &&
    !g.paused &&
    g.turn === 0 &&
    g.ball.front &&
    g.ball.bounces === 0;
  g.canVolley = () => g.volleyIncoming() && g.reach;
  g.runStage = () => Math.min(4, Math.floor(g.sprint * 4 + 1e-8));
  g.showLand = () =>
    g.phase === "play" &&
    !g.ball.bounces &&
    (level === 0 || (level === 1 && g.ball.flight - g.ball.age <= 0.5));
  g.slope = (dir) => dir * 0.59;
  g.preview = () =>
    g.slope(g.tap?.dir ?? (g.buffer > 0 && g.pending ? g.pending.dir : g.aim));
  function strike(dir, shot = {}) {
    const b = g.ball,
      i = g.turn;
    g.tap = null;
    g.p[i].swing = 0.22;
    g.p[i].volley = g.rally > 0 && b.front && b.bounces === 0 ? 0.65 : 0;
    let fill = i
      ? hell
        ? 1
        : 0.38 + 0.13 * level + 0.34 * Math.random()
      : (shot.fill ?? 0.55);
    b.fire = g.rally > 0 && (i ? g.cpuPower : !!shot.perfect);
    b.drop =
      g.rally > 0 &&
      !b.fire &&
      (i
        ? hell
          ? g.p[0].y > 350 && Math.random() < 0.88
          : g.p[0].y > 325 && Math.random() < [0.08, 0.16, 0.24][level]
        : !!shot.drop);
    if (hell && i && b.drop) fill = 0.12 + Math.random() * 0.28;
    g.pending = null;
    b.kind = b.fire
      ? "슈퍼샷"
      : b.drop
        ? "드롭샷"
        : g.rally
          ? "일반샷"
          : "서브";
    b.fill = fill;
    g.reach = false;
    g.trail = [];
    const base = 362 + level * 26 + Math.min(100, g.rally * 9);
    const full = base * 1.2;
    const speed = b.fire
      ? full * 1.5
      : base * (b.drop ? 0.79 + 0.23 * fill : 0.78 + 0.42 * fill);
    b.rebound = b.drop ? 0.42 : 0.955;
    const depth = b.drop
      ? 52 + 65 * fill
      : base * (g.rally ? (b.fire ? 1.13 : 0.78 + 0.35 * fill) : 1.005);
    const afterWall = depth / (speed * b.rebound);
    g.cpuPower = !i && Math.random() < [0.1, 0.22, 0.35, 0.55][level];
    const angle = !g.rally
      ? i
        ? -0.37
        : 0.37
      : i
        ? hell
          ? attack(g, b.y + speed * afterWall)
          : (g.p[0].x < 220 ? 1 : -1) * (0.18 + Math.random() * 0.45)
        : g.slope(dir);
    b.vx = angle * speed;
    b.vy = -speed;
    b.front = false;
    b.boast = false;
    g.p[i].boast = 0;
    b.bounces = 0;
    b.flight = b.y / speed + afterWall;
    b.age = 0;
    b.z = 18;
    b.vz = 245 * b.flight - 18 / b.flight;
    b.land = { x: fold(b.x + b.vx * b.flight), y: depth };
    if (hell && !i) {
      b.cut = intercept(b, fold);
      // A rushed swing can miss even when the AI reads the landing correctly.
      const wide = Math.abs(b.land.x - 220) > 150;
      const pressure =
        (wide ? 0.045 : 0) +
        (b.fire ? 0.1 : 0) +
        (g.p[0].volley ? 0.018 : 0) +
        Math.min(0.035, g.rally * 0.002);
      b.swungEarly = false;
      b.rushed = g.rally > 0 && Math.random() < pressure;
      if (g.rally) {
        history.push(b.land);
        if (history.length > 16) history.shift();
        g.home = recover(history);
      }
    }
    g.turn = 1 - i;
    g.rally++;
    g.phase = "play";
    g.buffer = 0;
    g.delay = profiles[level][1];
    g.error =
      (Math.random() * 2 - 1) *
      (hell
        ? 15
        : profiles[level][2] + (b.fire ? 26 : 0) + Math.min(30, 2 * g.rally));
  }
  g.hit = (dir = 0) => {
    if (g.paused) {
      g.paused = false;
      return;
    }
    if (g.phase === "over") {
      history.length = 0;
      resetSprint();
      g.score = [0, 0];
      g.server = 0;
      setup();
      g.phase = "ready";
      return;
    }
    if (g.phase === "ready") {
      if (g.server) g.phase = "serve";
      else strike(dir);
    } else if (g.phase === "play" && !g.turn) g.buffer = 0.24;
  };
  function point(i) {
    g.cancel();
    g.cpuPower = false;
    g.motion = null;
    g.lastMove = null;
    g.server = i;
    g.score[i]++;
    g.phase =
      g.score[i] >= 11 && g.score[i] - g.score[1 - i] >= 2 ? "over" : "point";
    g.clock = 0;
  }
  function move(p, dx, dy, d) {
    const k = Math.min(1, d / (Math.hypot(dx, dy) || 1));
    p.x = clamp(p.x + dx * k, 21, 419);
    p.y = clamp(p.y + dy * k, 28, 642);
  }
  g.step = (dt, x = 0, y = 0, analog = false) => {
    if (g.paused) return;
    tickSprint(dt);
    g.clock += dt;
    g.aim = x;
    for (const p of g.p) p.boast = Math.max(0, (p.boast || 0) - dt);
    for (const p of g.p) p.volley = Math.max(0, (p.volley || 0) - dt);
    for (const ring of g.rings) ring.age += dt;
    while (g.rings[0]?.age >= 0.38) g.rings.shift();
    if (g.charging()) g.charge += dt;
    if (g.phase === "point" && g.clock > 1.2) {
      setup();
      g.phase = g.server ? "serve" : "ready";
    }
    if (g.phase === "serve" && g.clock > 0.95) strike(0);
    if (g.phase !== "play") return;
    const [a, c] = g.p,
      b = g.ball;
    for (const p of g.p) p.swing = Math.max(0, (p.swing || 0) - dt);
    const running = g.runLeft > 0 && (g.target || x || y);
    const oldX = a.x,
      oldY = a.y;
    g.motion = null;
    if (g.tap && g.clock - g.tap.start >= 0.18) finishTap(false);
    if (g.tap && g.reach) return;
    if (g.target)
      move(
        a,
        g.target.x - a.x,
        g.target.y - a.y,
        dt * 342 * (1 + 0.4 * g.sprint),
      );
    else
      move(
        a,
        x * 500,
        y * 500,
        dt *
          342 *
          (1 + 0.4 * g.sprint) *
          (analog ? Math.min(1, Math.hypot(x, y)) : 1),
      );
    if (running && (oldX !== a.x || oldY !== a.y)) {
      g.motion = Math.atan2(a.y - oldY, a.x - oldX);
      g.stride += Math.hypot(a.x - oldX, a.y - oldY) * 0.092;
    }
    if (hell)
      g.playerVX += ((a.x - oldX) / dt - g.playerVX) * Math.min(1, dt * 9);
    b.age += dt;
    g.delay -= dt;
    g.buffer -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt - 245 * dt * dt;
    b.vz -= 490 * dt;
    if (b.x < 0 || b.x > 440) {
      // In a corner both walls may be crossed in one step. Compare time since impact.
      const sideAgo = (b.x < 0 ? b.x : b.x - 440) / b.vx;
      if (!b.front && !b.boast && (b.y >= 0 || sideAgo > b.y / b.vy)) {
        b.boast = true;
        g.p[1 - g.turn].boast = 0.65;
      }
      b.x = fold(b.x);
      b.vx *= -1;
    }
    if (b.y < 0) {
      b.y *= -b.rebound;
      b.vy *= -b.rebound;
      b.front = true;
    }
    if (b.y > 660) {
      b.y = 1320 - b.y;
      b.vy *= -0.72;
    }
    if (b.z <= 0) {
      if (!b.front) return point(g.turn);
      g.rings.push({ x: b.x, y: b.y, age: 0 });
      if (++b.bounces === 2) return point(1 - g.turn);
      b.z = 0;
      b.vz *= b.drop ? -0.28 : -0.53;
      b.vx *= 0.83;
      b.vy *= b.drop ? 0.55 : 0.83;
    }
    g.trail.push({ x: b.x, y: b.y - b.z * 0.22 });
    if (g.trail.length > 16) g.trail.shift();
    const chasing = g.turn && g.delay <= 0;
    const tx = chasing ? (b.bounces ? b.x : b.land.x) + g.error : 220;
    const ty = chasing ? (b.bounces ? b.y : b.land.y) + 12 : 360;
    if (hell) pursue(g, dt, move, chasing);
    else move(c, tx - c.x, ty - c.y, profiles[level][0] * dt);
    const p = g.p[g.turn];
    if (
      g.turn &&
      b.rushed &&
      !b.swungEarly &&
      b.front &&
      Math.hypot(c.x - b.x, c.y - b.y) < 85
    ) {
      c.swing = 0.22;
      b.swungEarly = true;
    }
    g.reach =
      b.front &&
      b.z < 96 &&
      Math.hypot(p.x - b.x, p.y - b.y) < (g.turn ? 54 : 74);
    if (
      g.reach &&
      (g.turn
        ? chasing && !b.rushed && Math.abs(g.error) < 80
        : g.buffer > 0 || (!g.held && g.target))
    ) {
      const queued = !g.turn && g.buffer > 0 && g.pending;
      strike(
        queued ? queued.dir : x || (g.target ? Math.sign(g.target.x - a.x) : 0),
        queued || {},
      );
    }
  };
  return g;
}
