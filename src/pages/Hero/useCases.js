import { useCallback, useLayoutEffect, useRef, useState } from "react";

// 1600 × 900 시안의 List 01~05. 첫 카드의 y와 각 카드의 [너비, 높이].
const opening = [
  [412, [620, 360], [310, 218]],
  [349, [620, 360], [330, 232]],
  [281, [550, 310], [440, 309]],
  [203, [470, 264], [584, 410]],
  [116, [394, 220], [605, 430], [342, 240]],
];
const gap = 18;
const small = [292, 205];

function layoutAt(step, count) {
  const [start, ...sizes] = opening[step] ?? [];
  // List 06부터는 직전 이미지의 하단이 408px에 닿도록 같은 배열을 반복한다.
  const current = step - opening.length + 2;
  let y = start ?? 108 - (current - 1) * (small[1] + gap);
  return Array.from({ length: count }, (_, i) => {
    const [width, height] = start != null
      ? sizes[i] ?? small
      : (i === current ? [605, 430] : i === current - 1 ? [434, 300] : small);
    const rect = [y, width, height];
    y += height + gap;
    return rect;
  });
}

export default function useCases(count) {
  const section = useRef(null);
  const list = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(0);
  const [grid, setGrid] = useState(false);
  const previousRects = useRef(null);

  const scrollToPosition = useCallback((value, behavior) => {
    const root = section.current;
    const distance = root.offsetHeight - root.firstElementChild.offsetHeight;
    window.scrollTo({
      top: window.scrollY + root.getBoundingClientRect().top + distance * value / (count - 1),
      behavior,
    });
  }, [count]);

  function select(index) {
    scrollToPosition(index, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  }

  function toggle() {
    previousRects.current = new Map(
      [...list.current.children].filter(card => card.dataset.case && !card.hidden)
        .map(card => [card.dataset.case, card.getBoundingClientRect()])
    );
    for (const card of list.current.children) {
      card.getAnimations().forEach(animation => animation.cancel());
    }
    setGrid(value => !value);
  }

  useLayoutEffect(() => {
    const before = previousRects.current;
    previousRects.current = null;
    if (before) {
      scrollToPosition(grid ? 0 : progress.current, "instant");
    }

    const root = section.current;
    const cards = [...list.current.children];
    const openingSteps = opening.length - 1;
    const frames = Array.from({ length: count + openingSteps - 1 }, (_, i) => layoutAt(i, count));
    let previous;
    function update() {
      const { top, height } = root.getBoundingClientRect();
      const distance = height - root.firstElementChild.offsetHeight;
      const position = Math.max(0, Math.min(1, -top / distance)) * (count - 1);
      if (previous === position) return;
      previous = progress.current = position;
      const step = position < 1 ? position * openingSteps : position + openingSteps - 1;
      const from = Math.floor(step);
      const to = Math.min(from + 1, frames.length - 1);
      let largest = 0;
      let maxWidth = 0;
      cards.forEach((card, i) => {
        const [y, width, height] = frames[from][i].map((a, k) =>
          a + (frames[to][i][k] - a) * (step - from)
        );
        card.style.setProperty("--y", y / 9 + "%");
        card.style.setProperty("--width", width / 16 + "%");
        card.style.setProperty("--height", height / 9 + "%");
        if (width > maxWidth) {
          largest = i;
          maxWidth = width;
        }
      });
      setActive(largest);
    }

    if (!grid) update();

    if (before && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const bounds = cards.map(card => card.getBoundingClientRect());
      cards.forEach((card, i) => {
        if (card.hidden) return;
        const first = before.get(card.dataset.case);
        const last = bounds[i];
        const start = first && first.bottom > 0 && first.top < window.innerHeight
          ? { transform: `translate(${first.x - last.x}px, ${first.y - last.y}px) scale(${first.width / last.width}, ${first.height / last.height})` }
          : { opacity: 0 };
        card.animate([start, { transform: "none", opacity: 1 }], {
          duration: grid ? 1100 : 550, easing: "cubic-bezier(.22, 1, .36, 1)",
        });
      });
    }

    if (grid) return;
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [grid, count, scrollToPosition]);

  return { section, list, active, grid, toggle, select };
}
