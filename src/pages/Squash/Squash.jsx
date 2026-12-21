import { lazy, Suspense, useLayoutEffect } from "react";
import styles from "./Squash.module.scss";

const SquashGame = lazy(() => import("../../components/games/squash/Squash.jsx"));

export default function Squash() {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <main className={styles.squash}>
      <Suspense fallback={<p role="status">게임 불러오는 중…</p>}>
        <SquashGame />
      </Suspense>
    </main>
  );
}
