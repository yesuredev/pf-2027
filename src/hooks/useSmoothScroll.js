import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function useSmoothScroll({ inertia = 140 } = {}) {
  const { key } = useLocation();

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let frame = null;
    let position;
    let lastScroll;
    let target;
    let lastTime;

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }

    function animate(now) {
      // 인트로 높이 보정이나 키보드 이동으로 바뀐 위치를 덮어쓰지 않는다.
      if (window.scrollY !== lastScroll) return stop();
      const elapsed = Math.max(0, now - lastTime);
      lastTime = now;
      position += (target - position) * (1 - Math.exp(-elapsed / inertia));
      if (Math.abs(target - position) < 0.5) position = target;
      window.scrollTo({ top: position, behavior: "instant" });
      lastScroll = window.scrollY;
      frame = position === target ? null : requestAnimationFrame(animate);
    }

    function onWheel(event) {
      if (
        event.defaultPrevented || !event.cancelable || reducedMotion.matches ||
        event.ctrlKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) return stop();

      for (const node of event.composedPath()) {
        if (node === document.body) break;
        if (node instanceof Element && node.scrollHeight > node.clientHeight &&
            /auto|scroll/.test(getComputedStyle(node).overflowY)) return stop();
      }

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1;
      const delta = event.deltaY * unit;
      const max = Math.max(0, root.scrollHeight - root.clientHeight);
      event.preventDefault();
      if (frame === null || lastScroll !== window.scrollY) {
        position = lastScroll = target = window.scrollY;
        lastTime = performance.now();
      }
      if ((target - position) * delta < 0) target = position;
      let next = target + delta;
      const section = event.target.closest?.("[data-scroll-accelerate]");
      if (section) {
        // 같은 방향으로 쌓인 이동량에 따라 가속하고, 추가 이동은 sticky 구간 안에서만 적용한다.
        const bounds = section.getBoundingClientRect();
        const start = window.scrollY + bounds.top;
        const end = start + bounds.height - root.clientHeight;
        if (position >= start && position <= end && next > start && next < end) {
          const boost = Math.min(0.8, Math.abs(target - position) / (root.clientHeight * 0.4));
          next = Math.max(start, Math.min(end, next + delta * boost));
        }
      }
      target = Math.max(0, Math.min(max, next));
      if (frame === null) frame = requestAnimationFrame(animate);
    }

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    reducedMotion.addEventListener("change", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
      reducedMotion.removeEventListener("change", stop);
    };
  }, [inertia, key]);
}
