import { lazy, Suspense, useRef } from "react";
import { Offscreen } from "../Offscreen/Offscreen";
import rally from "../../assets/images/offscreen/squash-rally.jpg";
import styles from "./Squash.module.scss";

const SquashGame = lazy(() => import("../../components/games/squash/Squash.jsx"));

function CourtMap() {
  return (
    <svg viewBox="0 0 116 80" fill="none" className={styles.map} aria-hidden="true">
      <g stroke="currentColor">
        <path d="M2 2H114V78H2ZM51 2V78M51 40H114M51 21H70V2M51 59H70V78" />
        <path strokeDasharray="3 3" d="M86 62 4 23 55 3 99 21" />
      </g>
      <circle className={styles.ball} cx="0" cy="0" r="4" />
    </svg>
  );
}

export default function Squash() {
  const court = useRef(null);

  function play() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    court.current.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
    const game = court.current.querySelector('[role="region"]');
    (game ?? court.current).focus({ preventScroll: true });
  }

  return (
    <Offscreen page="squash">
      <section className={styles.poster} aria-labelledby="squash-title">
        <img src={rally} alt="" fetchPriority="high" />
        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span aria-hidden="true" /> Court 01 &nbsp; / &nbsp; Singles
          </p>
          <h1 id="squash-title">Squash.</h1>
          <button className={styles.play} type="button" onClick={play}>
            Play a game
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
              <path d="M12 3v17M4 12l8 8 8-8" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
        <CourtMap />
      </section>
      <div className={styles.strip}>
        <span>1P <em>vs.</em> CPU</span>
        <span>11 points</span>
        <span>Win by two</span>
        <span>4 levels</span>
      </div>
      <section id="play" ref={court} tabIndex={-1} className={styles.squash} aria-label="스쿼시 미니게임">
        <Suspense fallback={<p role="status">게임 불러오는 중…</p>}>
          <SquashGame />
        </Suspense>
      </section>
    </Offscreen>
  );
}
