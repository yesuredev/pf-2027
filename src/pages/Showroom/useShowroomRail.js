import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export default function useShowroomRail(count) {
  const { key } = useLocation();
  const track = useRef(null);
  const stage = useRef(null);
  const rail = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = rail.current;
    const container = stage.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    let frame;
    let position = 0;
    let target = 0;
    let previous = 0;
    let lastTime = 0;

    function render() {
      list.style.setProperty("--position", position);
    }

    function animate(now) {
      const elapsed = Math.min(64, now - lastTime);
      lastTime = now;
      position += (target - position) * (1 - Math.exp(-elapsed / 95));
      if (Math.abs(target - position) < 0.0005) position = target;
      render();
      frame = position === target ? null : requestAnimationFrame(animate);
    }

    function moveTo(value) {
      target = value;
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    function readPosition(distance) {
      const progress = distance ? Math.max(0, Math.min(1, window.scrollY / distance)) : 0;
      return progress * (count - 1);
    }

    function sync(event) {
      const distance = track.current.offsetHeight - stage.current.offsetHeight;
      const value = readPosition(distance);
      const index = Math.round(value);
      setActive(index);

      if (event?.type !== "scroll" || !distance) {
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        frame = null;
        container.removeAttribute("data-moving");
        position = index;
        render();
      } else if (value !== previous) {
        container.setAttribute("data-moving", "");
        clearTimeout(timer);
        if (reduced.matches) {
          position = index;
          render();
        } else {
          moveTo(value);
        }
        timer = setTimeout(() => {
          if (!reduced.matches) {
            moveTo(index);
            if (window.scrollY > 0 && window.scrollY < distance && count > 1) {
              window.scrollTo({ top: distance * index / (count - 1), behavior: "instant" });
              // 브라우저가 픽셀 단위로 보정한 위치를 기준으로 다음 스크롤을 시작한다.
              previous = readPosition(distance);
              window.dispatchEvent(new Event("showroom:snap"));
            }
          }
          timer = setTimeout(() => container.removeAttribute("data-moving"), 300);
        }, 145);
      }
      previous = value;
    }

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    reduced.addEventListener("change", sync);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      reduced.removeEventListener("change", sync);
    };
  }, [count, key]);

  function select(index) {
    const distance = track.current.offsetHeight - stage.current.offsetHeight;
    if (!distance) {
      rail.current.children[index].scrollIntoView();
      return;
    }
    window.scrollTo({ top: distance * index / (count - 1), behavior: "instant" });
  }

  return { track, stage, rail, active, select };
}
