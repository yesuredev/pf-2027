import { useEffect, useRef } from "react";
import styles from "./CustomCursor.module.scss";

export default function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    let x, y;
    let frame;

    function update() {
      frame = null;
      const element = document.elementFromPoint(x, y);
      // 모달 위에서도 커서가 보이도록 같은 최상위 레이어로 올린다.
      if (element?.closest("dialog:modal")) {
        if (!cursor.matches(":popover-open")) {
          cursor.popover = "manual";
          cursor.showPopover();
        }
      } else if (cursor.hasAttribute("popover")) {
        cursor.removeAttribute("popover");
      }
      const target = element?.closest("[data-cursor-text]");
      const text = target?.dataset.cursorText ?? "";
      if (cursor.textContent !== text) cursor.textContent = text;
      cursor.style.setProperty("--cursor-color", target?.dataset.cursorColor ?? "");
    }

    function schedule() {
      if (!cursor.hidden && frame == null) frame = requestAnimationFrame(update);
    }

    function move(event) {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      cursor.style.setProperty("--cursor-x", x + "px");
      cursor.style.setProperty("--cursor-y", y + "px");
      cursor.hidden = false;
      schedule();
    }

    function hide() {
      cursor.hidden = true;
      cursor.removeAttribute("popover");
      cancelAnimationFrame(frame);
      frame = null;
    }

    // 슬라이드가 포인터 아래로 이동하는 경우에도 대상을 갱신한다.
    document.addEventListener("pointerover", move);
    document.addEventListener("pointermove", move);
    document.addEventListener("click", schedule);
    document.addEventListener("close", schedule, true);
    document.addEventListener("scroll", schedule, true);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("pointerover", move);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("click", schedule);
      document.removeEventListener("close", schedule, true);
      document.removeEventListener("scroll", schedule, true);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      hide();
    };
  }, []);

  return <div ref={cursorRef} className={styles.cursor} aria-hidden="true" hidden />;
}
