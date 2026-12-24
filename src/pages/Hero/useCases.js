import { useCallback, useLayoutEffect, useRef, useState } from "react";

// List 01~05의 첫 카드 하단과 각 카드 너비 (1600 × 900 기준).
const opening = [
  [772, 620, 310],
  [709, 620, 330],
  [591, 550, 440],
  [467, 470, 584],
  [336, 394, 605, 342],
];

const minWidth = 292;
const maxWidth = 620;

function frameHeight(width) {
  const progress = (width - minWidth) / (maxWidth - minWidth);
  return 580 + (660 - 580) * progress;
}

function layoutAt(step, count) {
  const [bottom, ...sizes] = opening[step] ?? [];
  // List 06부터는 현재 카드 바로 위 카드의 하단이 기준이다.
  const anchor = bottom == null ? step - opening.length + 1 : 0;
  const widths = Array.from({ length: count }, (_, i) => {
    if (bottom != null) return sizes[i] ?? minWidth;
    if (i === anchor) return 434;
    return i === anchor + 1 ? 605 : minWidth;
  });
  const preceding = widths.slice(0, anchor + 1).reduce((sum, width) => sum + width * frameHeight(width) / 940, 0);
  return [(bottom ?? 408) - anchor * 18, preceding, ...widths];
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
        .map(card => [card.dataset.case, {
          frame: card.getBoundingClientRect(), image: card.firstElementChild.getBoundingClientRect(),
        }])
    );
    for (const card of list.current.children) {
      card.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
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
      const [bottom, preceding, ...widths] = frames[from].map((a, k) =>
        a + (frames[to][k] - a) * (step - from)
      );
      list.current.style.setProperty("--bottom", bottom / 9 + "%");
      list.current.style.setProperty("--preceding", preceding / maxWidth);
      cards.forEach((card, i) => {
        card.style.setProperty("--width", widths[i] / maxWidth * 100 + "%");
        card.style.setProperty("--frame-height", frameHeight(widths[i]));
      });
      setActive(widths.indexOf(Math.max(...widths)));
    }

    if (!grid) update();

    if (before && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const timing = { duration: grid ? 1100 : 550, easing: "cubic-bezier(.22, 1, .36, 1)" };
      const bounds = cards.map(card => ({
        frame: card.getBoundingClientRect(), image: card.firstElementChild?.getBoundingClientRect(),
      }));
      cards.forEach((card, i) => {
        if (card.hidden) return;
        const previousCard = before.get(card.dataset.case);
        const first = previousCard?.frame;
        const { frame: last, image } = bounds[i];
        let start = { opacity: 0 };
        if (first && first.bottom > 0 && first.top < window.innerHeight) {
          // 이미지 배율은 유지하고 프레임 상하의 잘림만 보간한다.
          const scale = first.width / last.width;
          const dy = first.y - last.y + (first.height - last.height) / 2;
          const inset = (last.height - first.height / scale) / 2;
          const initial = previousCard.image;
          const dxImage = (initial.x - first.x) / scale - (image.x - last.x);
          const dyImage = (initial.y - first.y - first.height / 2) / scale
            - (grid ? image.y - last.y - last.height / 2 : 0);
          card.firstElementChild.animate([
            { transform: `translate(${dxImage}px, ${dyImage}px) scale(${initial.width / (scale * image.width)})` },
            { transform: grid ? "none" : "translateY(-50%)" },
          ], timing);
          start = {
            transform: `translate(${first.x - last.x}px, ${dy}px) scale(${scale})`,
            clipPath: `inset(${inset}px 0)`,
          };
        }
        card.animate([start, { transform: "none", clipPath: "inset(0)", opacity: 1 }], timing);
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
