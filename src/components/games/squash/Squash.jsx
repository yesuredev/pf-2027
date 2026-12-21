import { useEffect, useEffectEvent, useRef, useState } from "react";

import HallOfFame from "./HallOfFame.jsx";
import { levels, saveBest, subscribeScores } from "./rankings.js";
import { game } from "./game";
import { draw } from "./draw";
import s from "./Squash.module.scss";
function scoreboard({ phase, paused, level, rally, turn, server, score, ball }) {
  return { phase, paused, level, rally, turn, server, score: [...score], kind: ball.kind };
}

export default function Squash() {
  const [initialGame] = useState(() => game());
  const [g, setScoreboard] = useState(() => scoreboard(initialGame));
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem("squash.nickname") || "Player";
    } catch {
      return "Player";
    }
  });
  const [records, setRecords] = useState([]);
  const [status, setStatus] = useState("순위 불러오는 중…");
  useEffect(() => subscribeScores(rows => {
    setRecords(rows);
    setStatus("");
  }, error => {
    console.error("Squash leaderboard", error);
    setStatus("공용 순위에 연결할 수 없어요.");
  }), []);

  function saveError(error) {
    console.error("Squash score", error);
    setStatus("기록을 저장하지 못했어요.");
  }

  const finish = useEffectEvent(match => {
    saveBest(name, match).catch(saveError);
  });

  function rename(next) {
    if (next === name) return;
    setName(next);
    try {
      localStorage.setItem("squash.nickname", next);
    } catch {
      // 브라우저 저장소가 차단돼도 현재 세션의 이름은 유지한다.
    }
    saveBest(next).catch(saveError);
  }
  const root = useRef(null);
  const canvas = useRef(),
    ref = useRef(initialGame),
    keys = useRef(new Set());
  const stick = useRef({ id: null, x: 0, y: 0 }),
    knob = useRef(null),
    shotId = useRef(null);
  function center(e) {
    if (e && stick.current.id !== e.pointerId) return;
    stick.current = { id: null, x: 0, y: 0 };
    if (knob.current) knob.current.style.translate = "0px 0px";
  }
  function steer(e) {
    if (e.pointerId !== stick.current.id) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2,
      dy = e.clientY - rect.top - rect.height / 2;
    const distance = Math.hypot(dx, dy),
      radius = rect.width * 0.31;
    const scale = Math.min(1, radius / (distance || 1));
    knob.current.style.translate = dx * scale + "px " + dy * scale + "px";
    const power = Math.max(0, Math.min(1, (distance / radius - 0.14) / 0.86));
    stick.current.x = (power * dx) / (distance || 1);
    stick.current.y = (power * dy) / (distance || 1);
    ref.current.target = null;
  }
  function endShot(e, cancel = false) {
    if (shotId.current !== e.pointerId) return;
    shotId.current = null;
    if (cancel) ref.current.cancel();
    else ref.current.spaceUp(stick.current.x);
  }
  function act() {
    const a = ref.current;
    if (a.phase === "play" && !a.paused) {
      a.cancel();
      a.lastMove = null;
      a.paused = true;
    } else a.hit();
  }
  useEffect(() => {
    const host = root.current;
    host.focus({ preventScroll: true });
    const c = canvas.current,
      ctx = c.getContext("2d"),
      k = keys.current;
    let frame,
      last = performance.now(),
      acc = 0,
      prev = "";
    const axis = (r, l) => Number(k.has(r)) - Number(k.has(l));
    function loop(now) {
      const a = ref.current;
      acc += Math.min(0.08, (now - last) / 1000);
      last = now;
      while (acc >= 1 / 120) {
        const pad = stick.current;
        if (pad.id !== null) a.step(1 / 120, pad.x, pad.y, true);
        else a.step(1 / 120, axis("KeyD", "KeyA"), axis("KeyS", "KeyW"));
        acc -= 1 / 120;
      }
      draw(ctx, a);
      const next = [
        a.phase,
        a.paused,
        a.level,
        a.rally,
        a.server,
        a.ball.kind,
        a.turn,
        ...a.score,
      ].join("/");
      if (prev !== next) {
        const snapshot = scoreboard(a);
        setScoreboard(snapshot);
        if (snapshot.phase === "over") {
          finish(snapshot);
        }
        prev = next;
      }
      frame = requestAnimationFrame(loop);
    }
    function down(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return;
      if (e.code === "Space" && e.target.tagName === "BUTTON") return;
      if (!["Space", "KeyA", "KeyD", "KeyW", "KeyS", "Escape"].includes(e.code))
        return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      const a = ref.current;
      if (e.code === "Escape") {
        if (a.phase === "play") {
          a.cancel();
          a.lastMove = null;
          a.paused = !a.paused;
        }
        return;
      }
      if (e.code !== "Space") a.moveDown(e.code, e.timeStamp);
      k.add(e.code);
      a.target = null;
      if (e.code === "Space") a.spaceDown(axis("KeyD", "KeyA"));
    }
    function up(e) {
      if (!k.has(e.code)) return;
      if (e.code === "Space") ref.current.spaceUp(axis("KeyD", "KeyA"));

      k.delete(e.code);
    }
    function blur() {
      center();
      shotId.current = null;
      k.clear();
      ref.current.cancel();
      ref.current.lastMove = null;
      if (ref.current.phase === "play") ref.current.paused = true;
    }
    function leave(e) {
      if (!host.contains(e.relatedTarget)) blur();
    }
    host.addEventListener("focusout", leave);
    host.addEventListener("keydown", down);
    host.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("focusout", leave);
      host.removeEventListener("keydown", down);
      host.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
  function aim(e) {
    if (e.pointerType === "touch" || stick.current.id !== null) return;
    const c = canvas.current;
    if (!c.hasPointerCapture(e.pointerId)) return;
    const a = ref.current,
      r = c.getBoundingClientRect();
    if ((a.phase === "ready" && !a.held) || a.paused) a.hit();
    a.lastMove = null;
    a.target = {
      x: ((e.clientX - r.left) * 472) / r.width - 16,
      y:
        ((e.clientY - r.top) * 692) / r.height -
        16 -
        (e.pointerType === "touch" ? 44 : 0),
    };
  }
  const live = g.phase === "play";
  return (
    <div className={s.layout}>
      <div
        className={s.game}
        ref={root}
        tabIndex={0}
        role="region"
        aria-label="스쿼시 게임"
        onClick={(e) => {
          if (e.target.closest("button"))
            root.current.focus({ preventScroll: true });
        }}
      >
        <div className={s.head}>
          <h2>
            SQUASH<span>.</span>
          </h2>
          <div className={s.score}>
            <b>YOU</b>
            <strong>{g.score[0]}</strong>
            <small>
              11점제
              <br />
              2점 차
            </small>
            <strong>{g.score[1]}</strong>
            <b>CPU</b>
          </div>
        </div>
        <div className={s.panel}>
          <div role="group" aria-label="난이도" className={s.levels}>
            {levels.map((v, i) => (
              <button
                type="button"
                className={i === 3 ? s.hell : undefined}
                key={v}
                disabled={g.phase !== "ready" || g.score.some(Boolean)}
                aria-pressed={g.level === i}
                onClick={() => (ref.current = game(i))}
              >
                {i === 3 && <span aria-hidden="true">🔥</span>}
                {v}
              </button>
            ))}
          </div>
          <div className={s.status}>
            <b>
              {g.paused
                ? "일시 정지"
                : live
                  ? g.turn
                    ? "CPU 차례"
                    : "내 차례"
                  : g.phase === "over"
                    ? "경기 종료"
                    : g.phase === "point"
                      ? "득점"
                      : g.server
                        ? "CPU 서브"
                        : "내 서브"}
            </b>
            <span>
              {live && g.kind + "\u3000"}RALLY&emsp;{g.rally}
            </span>
          </div>
          <div className={s.actions}>
            <button
              type="button"
              disabled={["serve", "point"].includes(g.phase)}
              onClick={act}
            >
              {g.paused
                ? "계속하기 ▶"
                : live
                  ? "일시 정지 Ⅱ"
                  : g.phase === "over"
                    ? "새 경기"
                    : g.phase === "ready"
                      ? "서브하기\u3000↗"
                      : "준비 중"}
            </button>
            <button
              type="button"
              aria-label="경기 초기화"
              onClick={() => (ref.current = game(g.level))}
            >
              ↻
            </button>
          </div>
          <div className={s.touch}>
            <div
              className={s.stick}
              role="group"
              aria-label="이동 및 조준 패드"
              onPointerDown={(e) => {
                if (stick.current.id !== null) return;
                ref.current.moveDown("Pad", e.timeStamp);
                stick.current.id = e.pointerId;
                e.currentTarget.setPointerCapture(e.pointerId);
                steer(e);
              }}
              onPointerMove={steer}
              onPointerUp={center}
              onPointerCancel={(e) => {
                ref.current.lastMove = null;
                center(e);
              }}
              onLostPointerCapture={center}
            >
              <div ref={knob} />
            </div>
            <div className={s.shots}>
              <button
                type="button"
                disabled={g.paused || (!live && g.phase !== "ready")}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (shotId.current !== null) return;
                  shotId.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  ref.current.spaceDown(stick.current.x);
                }}
                onPointerUp={(e) => endShot(e)}
                onLostPointerCapture={(e) => endShot(e, true)}
                onPointerCancel={(e) => endShot(e, true)}
              >
                타격
              </button>
            </div>
          </div>
          <p className={s.hint}>
            왼쪽 두 번 · 질주&emsp;오른쪽 두 번 · 드롭샷&emsp;길게 · 충전
          </p>
          <p>
            <kbd>WASD</kbd> 이동&emsp;<kbd>Space</kbd> 타격&emsp;<kbd>Esc</kbd> 정지
          </p>
          <p>Space 두 번으로 드롭샷 · WASD 더블탭으로 3초 질주</p>
          <p>랠리 중 A / D로 좌우 조준 · 떼면 정면</p>
          <p>길게 눌러 충전 · RELEASE!가 뜨면 떼서 슈퍼샷</p>
        </div>
        <canvas
          width="944"
          height="1384"
          ref={canvas}
          onPointerDown={(e) => {
            root.current.focus({ preventScroll: true });
            e.currentTarget.setPointerCapture(e.pointerId);
            aim(e);
          }}
          onPointerMove={aim}
        />
      </div>
      <HallOfFame
        board={{ name, records, status }}
        match={g}
        onRename={rename}
      />
    </div>
  );
}
