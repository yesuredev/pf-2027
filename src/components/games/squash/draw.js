const ink = "#10182d",
  lime = "#d6ff45",
  orange = "#ff784b";
export function draw(ctx, g) {
  const c = ctx;
  c.setTransform(2, 0, 0, 2, 32, 32);
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function oval(x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 7);
    c.fill();
  }
  function label(s, x, y, size, color) {
    c.font = "900 " + size + "px Arial";
    c.fillStyle = color;
    c.textAlign = "center";
    c.fillText(s, x, y);
  }
  rect(-16, -16, 472, 692, ink);
  rect(-12, -12, 464, 684, "#527bff");
  rect(-8, -7, 456, 675, "#163cb9");
  rect(0, 0, 440, 660, "#2857ed");
  for (let x = 0; x < 440; x += 40) rect(x, 0, 20, 660, "#ffffff07");
  rect(0, 0, 440, 14, "#00105a44");
  rect(0, 0, 440, 5, lime);
  c.lineWidth = 3;
  c.strokeStyle = "#dce7ff";
  c.strokeRect(0, 0, 440, 660);
  c.strokeRect(0, 361, 110, 110);
  c.strokeRect(330, 361, 110, 110);
  rect(110, 359.5, 220, 3, "#dce7ff");
  rect(218.5, 361, 3, 299, "#dce7ff");
  label("▲   F R O N T   W A L L   ▲", 220, 36, 11, "#cddaff");
  c.save();
  c.translate(220, 216);
  c.transform(1, 0, -0.22, 1, 0, 0);
  label("SQUASH", 0, 0, 83, "#ffffff19");
  c.restore();
  const b = g.ball;
  function flames(x, y, angle, size) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    const t = Math.floor(g.clock * 28);
    c.shadowBlur = 20;
    c.shadowColor = "#ff4900";
    oval(0, 0, 15, 17, "#ff4720");
    c.shadowBlur = 0;
    for (let i = -3; i <= 3; i++) {
      const u = (Math.sin(i * 19 + t * 0.82) + 1) / 2;
      const h = 21 + 17 * u - 4 * Math.abs(i);
      rect(i * 4 - 3, -h, 6, h + 4, "#ff5014");
      rect(i * 4 - 2, -h * 0.74, 5, h * 0.74 + 5, "#ffae12");
      rect(i * 4 - 1, -h * 0.48, 4, h * 0.48 + 6, "#fff45c");
      if (u > 0.55) rect(i * 5, -h - 9, 3, 4, "#ffe539");
    }
    c.restore();
  }
  if (g.phase === "play" && !g.turn) {
    const { x, y } = g.p[0];
    const angle = Math.atan(g.preview());
    const radius = Math.min(
      90,
      y + 4,
      (angle < 0 ? x : 440 - x) / Math.max(0.01, Math.abs(Math.sin(angle))),
    );
    const span = 0.67;
    const half = radius * Math.sin(span);
    c.save();
    c.beginPath();
    c.rect(0, 0, 440, 660);
    c.clip();
    c.translate(x, y);
    c.rotate(angle);
    const glow = c.createLinearGradient(-half, 0, half, 0);
    for (const [stop, alpha] of [
      [0, 0],
      [0.2, 0.47],
      [0.4, 0.95],
      [0.5, 1],
      [0.6, 0.95],
      [0.8, 0.47],
      [1, 0],
    ]) {
      glow.addColorStop(stop, "rgba(255,255,255," + alpha + ")");
    }
    c.strokeStyle = glow;
    c.lineWidth = Math.min(7.5, radius * 0.095);
    c.beginPath();
    c.arc(0, 0, radius, -Math.PI / 2 - span, -Math.PI / 2 + span);
    c.stroke();
    c.restore();
  }
  for (const ring of g.rings) {
    const t = ring.age / 0.38;
    c.save();
    c.globalAlpha = 0.8 * (1 - t);
    c.strokeStyle = "white";
    c.lineWidth = 2.8 - 1.2 * t;
    const r = 9 + 28 * Math.sqrt(t);
    c.beginPath();
    c.ellipse(ring.x, ring.y, r, r * 0.55, 0, 0, 2 * Math.PI);
    c.stroke();
    c.restore();
  }
  function jump(volley) {
    const phase = Math.min(1, (0.65 - (volley || 0)) / 0.36);
    return 4 * phase * (1 - phase);
  }
  if (g.showLand()) {
    oval(b.land.x, b.land.y, 14, 9, "#ffffffaa");
    oval(b.land.x, b.land.y, 10, 6, "#2857ed");
  }
  g.p.forEach(({ x, y, swing, volley }, i) => {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    const color = i ? orange : lime;
    if (!i && g.phase === "play" && !g.turn && g.reach) {
      oval(0, 0, 37, 37, "#d6ff4566");
    }
    const runner = i ? g.p[1] : g;
    const running = runner.motion != null;
    const stage = running
      ? Math.min(4, Math.floor(runner.sprint * 4 + 1e-8))
      : 0;
    const stride = running
      ? Math.sin(runner.stride) * (0.78 + 0.15 * stage)
      : 0;
    if (running) {
      c.save();
      c.beginPath();
      c.rect(-x, -y, 440, 660);
      c.clip();
      // Leave progressively longer pixel silhouettes along the movement axis.
      for (let j = stage - 1; j > 0; j--) {
        const offset = -j * 17;
        c.save();
        c.translate(
          offset * Math.cos(runner.motion),
          offset * Math.sin(runner.motion),
        );
        c.globalAlpha = 0.32 - 0.075 * j;
        rect(-13, -22, 26, 24, color);
        rect(-19, -11, 38, 25, color);
        rect(-15, 14, 11, 9, color);
        rect(4, 14, 11, 9, color);
        c.restore();
      }
      c.rotate(runner.motion);
      const len = 30 + runner.sprint * 62 + stage * 6;
      const streak = c.createLinearGradient(-len - 18, 0, -18, 0);
      streak.addColorStop(0, color + "00");
      streak.addColorStop(0.7, color);
      streak.addColorStop(1, "#ffffff");
      const count = 1 + stage;
      c.globalAlpha = 0.54 + 0.115 * stage;
      for (let n = -count; n <= count; n++) {
        const width =
          len * (1 - (0.45 * Math.abs(n)) / count) +
          4 * Math.sin(runner.stride + 2 * n);
        rect(-18 - width, n * 5 - 1, width, n % 2 === 0 ? 3 : 1.6, streak);
      }
      if (stage >= 3) {
        for (let j = 0; j < stage * 2; j++) {
          const progress = (runner.stride * 0.04 + j * 0.37) % 1;
          c.globalAlpha = 1 - progress;
          rect(
            -15 - progress * len,
            (j % 2 ? 1 : -1) * (16 + progress * 14),
            stage === 4 ? 7 : 4,
            3,
            lime,
          );
        }
      }
      if (stage === 4) {
        c.globalAlpha = 0.9;
        c.lineWidth = 3;
        c.strokeStyle = "#eeffa6";
        c.beginPath();
        c.arc(0, 0, 31, -1.02, 1.02);
        c.stroke();
      }
      c.restore();
    }
    const lift = jump(volley);
    const height = lift * Math.min(29, Math.max(0, y - 27));
    c.save();
    c.globalAlpha = 1 - 0.38 * lift;
    oval(3, 10, 28 - 7 * lift, 20 - 6 * lift, "#0a218a88");
    c.restore();
    c.translate(0, -height - 3 * Math.abs(stride));
    c.scale(1 + lift * 0.075, 1 + lift * 0.075);

    c.save();
    if (i) c.scale(-1, 1);
    c.translate(19, -4);
    c.rotate(swing ? 1.4 - swing * 10 : 0.68);
    const hot = i ? g.cpuPower && b.age > 0.15 : g.timed();
    if (hot || (swing && b.fire && g.turn !== i)) flames(0, -30, -0.45, 1.17);
    if (!i && g.charging()) {
      c.save();
      c.rotate(-0.68);
      c.translate(-19, 4);
      const left = Math.max(-x, Math.min(-36, 368 - x));
      const top = y < 56 ? 31 : -48;
      rect(left, top, 72, 12, ink);
      rect(left + 3, top + 3, 66, 6, "#66769b");
      rect(left + 3, top + 3, 66 * g.fill(), 6, g.dropMode ? "#58ebff" : lime);
      if (g.rally && !g.dropMode) rect(left + 36, top + 3, 12, 6, "#ffae22");
      rect(left + 2 + Math.min(66, g.charge * 60), top + 1, 3, 10, "white");
      label(
        hot && g.reach
          ? "RELEASE!"
          : (g.dropMode && g.rally ? "DROP " : "") +
              Math.round(g.fill() * 100) +
              "%",
        left + 36,
        top - 5,
        12,
        hot ? lime : "white",
      );
      c.restore();
    }
    rect(-3, -22, 6, 26, ink);
    rect(-1, -22, 2, 22, "white");
    oval(0, -30, 11, 16, ink);
    oval(0, -30, 8, 13, color);
    oval(0, -30, 6, 11, "#3155ab");
    for (let j = -4; j <= 4; j += 4) rect(j, -39, 1, 18, "white");
    for (let j = -36; j <= -24; j += 4) rect(-5, j, 11, 1, "white");
    c.restore();
    for (let s of [-1, 1]) {
      c.save();
      c.translate(
        s * lift * 3 + s * stride * 3,
        s * stride * 7 - lift * (s === 1 ? 6 : 2),
      );
      rect(9 * s - 6, 9, 12, 15, ink);
      rect(9 * s - 4, 13, 8, 9, "white");
      c.restore();
      rect(s * 19 - 6, -8, 12, 18, ink);
      rect(s * 19 - 4, -6, 8, 13, "#ffa876");
    }
    rect(-19, -12, 38, 26, ink);
    rect(-17, -10, 34, 20, color);
    rect(-13, -22, 26, 26, ink);
    rect(-9, -25, 18, 5, ink);
    rect(-16, -16, 32, 6, "white");
    rect(-8, -7, 15, 5, "#354059");
    if (g.phase !== "play") {
      rect(-26, 32, 52, 21, ink);
      label(i ? "CPU" : "YOU", 0, 47, 13, color);
    }
    c.restore();
  });
  if (g.phase === "play") {
    const { x, y } = g.p[0];
    const fill = g.runLeft ? g.runLeft / 3 : 1 - g.cooldown / 3;
    const tint = g.cooldown ? "#ffab78" : lime;
    c.save();
    c.translate(
      Math.round(Math.max(34, Math.min(406, x))),
      Math.round(Math.min(665, y + (y < 56 && g.charging() ? 61 : 43))),
    );
    rect(-34, -9, 68, 18, ink);
    rect(-13, -3, 44, 6, "#374360");
    rect(-13, -3, 44 * fill, 6, tint);
    c.strokeStyle = tint;
    c.lineWidth = 2;
    c.lineCap = "round";
    c.lineJoin = "round";
    oval(-21, -5, 2, 2, tint);
    c.beginPath();
    c.moveTo(-31, -1);
    c.lineTo(-28, -4);
    c.lineTo(-24, -2);
    c.lineTo(-21, 0);
    c.lineTo(-18, -2);
    c.moveTo(-24, -2);
    c.lineTo(-26, 2);
    c.lineTo(-30, 5);
    c.moveTo(-26, 2);
    c.lineTo(-22, 3);
    c.lineTo(-21, 6);
    c.stroke();
    c.restore();
  }
  if (g.phase === "play")
    g.trail.forEach(({ x, y }, i) =>
      oval(x, y, i * 0.38, i * 0.38, "#fff7ac66"),
    );
  oval(b.x, b.y + 4, 9, 5, "#071e79aa");
  const y = b.y - b.z * 0.22;
  if (b.fire && g.phase === "play" && b.age < 0.65) {
    g.trail.forEach(({ x, y }, i) =>
      oval(x, y, i * 0.72, i * 0.72, i < 8 ? "#ff39149c" : "#ff9200"),
    );
    flames(
      b.x,
      y,
      Math.atan2(-b.vx, b.vy - 0.22 * b.vz),
      Math.min(1.1, (0.65 - b.age) * 8),
    );
  }
  if (b.drop && g.phase === "play") {
    const aqua = "#55ffec";
    g.trail.forEach(({ x, y }, i) => {
      if (i % 3 === 0)
        oval(x, y, 2 + i * 0.38, 2 + i * 0.38, i < 9 ? "#57ffed7a" : aqua);
    });
    oval(b.x, y, 13, 13, aqua);
    const left = Math.min(370, Math.max(4, b.x - 33));
    const top = y < 48 ? y + 22 : y - 43;
    rect(left, top, 66, 21, ink);
    label("DROP ↓", left + 33, top + 15, 14, aqua);
  }
  oval(b.x, y, 10, 10, ink);
  oval(b.x, y, 8, 8, b.drop ? "#55ffec" : "#ffef57");
  oval(b.x - 2, y - 3, 3, 3, "white");
  if (g.volleyIncoming()) {
    const ready = g.canVolley();
    const side = b.x < 95 ? 1 : b.x > 345 ? -1 : b.x >= g.p[0].x ? 1 : -1;
    const slots = [
      [side * 55, 0],
      [-side * 55, 0],
      [0, 39],
      [0, -45],
      [side * 52, 45],
      [-side * 52, 45],
    ];
    const [cx, cy] = slots
      .map(([dx, dy]) => [b.x + dx, y + dy])
      .find(
        ([x, v]) =>
          x >= 36 &&
          x <= 404 &&
          v >= 13 &&
          v <= 647 &&
          !(
            b.drop &&
            Math.abs(x - b.x) < 69 &&
            Math.abs(v - y - (y < 48 ? 32 : -33)) < 24
          ) &&
          g.p.every((p) => Math.abs(p.x - x) > 63 || Math.abs(p.y - v) > 39),
      ) ?? [b.x + side * 55, Math.max(13, Math.min(647, y))];
    c.save();
    c.strokeStyle = ready ? lime : "white";
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(b.x, y, 16, 0, Math.PI * 2);
    c.stroke();
    rect(cx - 35, cy - 12, 70, 24, ready ? ink : "white");
    rect(cx - 33, cy - 10, 66, 20, ready ? lime : ink);
    label("VOLLEY", cx, cy + 5, 14, ready ? ink : "white");
    c.restore();
  }
  g.p.forEach(({ volley, boast, x, y }, i) => {
    const tags = [
      ["VOLLEY!", volley],
      ["BOAST!", boast],
    ].filter(([, time]) => time > 0);
    tags.forEach(([name, time], row) => {
      c.save();
      c.globalAlpha = Math.min(1, time * 5);
      const top =
        y - 46 - 29 * jump(volley) - 18 * (1 - time / 0.65) - row * 26;
      c.translate(
        Math.max(46, Math.min(394, x)),
        Math.max(12 + 26 * (tags.length - 1 - row), top),
      );
      c.transform(1, 0, -0.16, 1, 0, 0);
      rect(-42, -12, 84, 24, ink);
      label(name, 0, 6, 17, i ? orange : lime);
      c.restore();
    });
  });
  if (g.paused || ["point", "over"].includes(g.phase)) {
    rect(84, 275, 272, 65, ink);
    label(
      g.paused
        ? "PAUSED"
        : (g.server ? "CPU" : "YOU") + (g.phase === "over" ? " WIN" : " +1"),
      220,
      318,
      32,
      g.paused ? "white" : g.server ? orange : lime,
    );
  }
}
