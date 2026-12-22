import { useEffect, useRef } from "react";
import styles from "./ScrollIndicator.module.scss";

const tickCount = 11;

export default function ScrollIndicator({ trackRef, className = "" }) {
  const widgetRef = useRef(null);
  const sliderRef = useRef(null);

  useEffect(() => {
    const widget = widgetRef.current;
    const slider = sliderRef.current;
    const root = document.documentElement;

    function sync() {
      const distance = trackRef ? trackRef.current.offsetHeight - widget.parentElement.offsetHeight : root.scrollHeight - root.clientHeight;
      widget.hidden = distance <= 0;
      if (widget.hidden) return;

      const progress = Math.min(1, Math.max(0, window.scrollY / distance));
      slider.value = String(progress * 100);
      slider.setAttribute("aria-valuetext", Math.round(progress * 100) + "%");
      widget.style.setProperty("--progress", progress);
    }

    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, { passive: true });
    sync();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync);
    };
  }, [trackRef]);

  function seek(event) {
    const root = document.documentElement;
    window.scrollTo({
      top: (trackRef ? trackRef.current.offsetHeight - widgetRef.current.parentElement.offsetHeight : root.scrollHeight - root.clientHeight) * event.currentTarget.valueAsNumber / 100,
      behavior: "instant",
    });
  }

  return (
    <div className={`${styles.indicator} ${className}`} ref={widgetRef} hidden>
      <input
        ref={sliderRef}
        type="range"
        aria-label="페이지 스크롤 위치"
        step="any"
        defaultValue="0"
        onInput={seek}
      />
      {Array.from({ length: tickCount }, (_, index) => (
        <span key={index} aria-hidden="true" />
      ))}
    </div>
  );
}
