import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

export default function useHeaderVisibility() {
  const headerRef = useRef(null);
  const { key } = useLocation();

  useLayoutEffect(() => {
    const header = headerRef.current;
    const root = document.documentElement;
    const position = () => Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
    let previous = position();
    function showHeader() {
      header.removeAttribute("data-hidden");
    }
    showHeader();

    // 쇼룸이 슬라이드를 정렬할 때는 현재 스크롤 방향을 유지한다.
    function syncPosition() {
      previous = position();
      if (previous < 200) showHeader();
    }

    function onScroll() {
      const current = position();
      // 관성 스크롤 끝의 미세한 반동은 방향 전환에서 제외한다.
      if (current < 200) {
        showHeader();
      } else if (previous < 200 || current >= previous + 4) {
        header.toggleAttribute("data-hidden", true);
      } else if (current <= previous - 4) {
        showHeader();
      } else {
        return;
      }
      previous = current;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("showroom:snap", syncPosition);
    header.addEventListener("focusin", showHeader);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("showroom:snap", syncPosition);
      header.removeEventListener("focusin", showHeader);
    };
  }, [key]);

  return headerRef;
}
