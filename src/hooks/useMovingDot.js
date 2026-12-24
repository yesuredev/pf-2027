import { useLayoutEffect, useRef } from "react";
import styles from "./useMovingDot.module.scss";

// 페이지 안에서 각 section의 점에 data-dot-target을 지정한다.
export default function useMovingDot({
  enabled = true,
  threshold = 0.3,
  duration = 875,
  curvature = 0.04,
} = {}) {
  const rootRef = useRef(null);
  const dotRef = useRef(null);

  useLayoutEffect(() => {
    const markers = [...rootRef.current.querySelectorAll("[data-dot-target]")];
    const targets = markers.map((marker) => ({
      section: marker.closest("section"),
      threshold: Number(marker.dataset.dotThreshold ?? threshold),
    }));
    const dot = dotRef.current;
    const visibility = markers.map((marker) => marker.style.visibility);
    markers.forEach((marker, index) => {
      marker.style.visibility = index === 0 ? "visible" : "hidden";
    });

    let dotFrame;
    let destination = 0;

    function syncDot() {
      const height = window.innerHeight;
      const next = targets.findLastIndex(
        (target) => target.section.getBoundingClientRect().top <= height - height * target.threshold,
      );
      if (next < 0 || next === destination) return;

      // 이동 도중 방향을 바꿔도 현재 보이는 점에서 출발한다.
      cancelAnimationFrame(dotFrame);
      const previous = markers[destination];
      const direction = Math.sign(next - destination);
      const from = (dot.hidden ? previous : dot).getBoundingClientRect();
      previous.style.visibility = "hidden";
      destination = next;
      const target = markers[next];
      const startedAt = performance.now();
      dot.hidden = false;

      function fly(now) {
        const t = Math.min(1, Math.max(0, (now - startedAt) / duration));
        if (t === 1) {
          dot.hidden = true;
          target.style.visibility = "visible";
          return;
        }

        const progress = t * t * (3 - 2 * t);
        const to = target.getBoundingClientRect();
        const size = from.width + (to.width - from.width) * progress;
        // 이동 경로의 중간에서 곡선의 변위가 가장 커진다.
        const dx = to.left - from.left;
        const dy = to.top - from.top;
        const bend = direction * curvature * 4 * progress * (1 - progress);
        const x = from.left + dx * progress - dy * bend;
        const y = from.top + dy * progress + dx * bend;
        dot.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${size})`;
        dotFrame = requestAnimationFrame(fly);
      }

      fly(startedAt);
    }

    if (enabled) {
      window.addEventListener("scroll", syncDot, { passive: true });
      window.addEventListener("resize", syncDot);
      syncDot();
    }

    return () => {
      window.removeEventListener("scroll", syncDot);
      window.removeEventListener("resize", syncDot);
      cancelAnimationFrame(dotFrame);
      dot.hidden = true;
      markers.forEach((marker, index) => {
        marker.style.visibility = visibility[index];
      });
    };
  }, [enabled, threshold, duration, curvature]);

  return {
    rootRef,
    dotProps: { ref: dotRef, className: styles.movingDot, "aria-hidden": true, hidden: true },
  };
}
