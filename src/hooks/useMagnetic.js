import { useRef } from "react";

export default function useMagnetic({
  proximity = 20,
  strength = 0.2,
  innerStrength = 0.1,
} = {}) {
  const targetRef = useRef(null);
  const innerRef = useRef(null);
  const overlayRef = useRef(null);

  function move(x, y, returning = false) {
    function translate(element, factor, duration) {
      if (!element) return;
      element.style.transition = returning
        ? "translate 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)"
        : `translate ${duration}s cubic-bezier(0.215, 0.61, 0.355, 1)`;
      element.style.translate = `${x * factor}px ${y * factor}px`;
    }

    translate(targetRef.current, strength, 0.1);
    translate(innerRef.current, innerStrength, 0.2);
    translate(overlayRef.current, innerStrength, 0.2);
  }

  function reset() {
    move(0, 0, true);
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch") return;
    // 움직이지 않는 부모 영역을 기준으로 거리를 계산한다.
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const target = targetRef.current;
    if (Math.abs(x) > target.offsetWidth / 2 + proximity ||
        Math.abs(y) > target.offsetHeight / 2 + proximity) {
      reset();
      return;
    }
    move(x, y);
  }

  return {
    targetRef,
    innerRef,
    overlayRef,
    areaProps: { onPointerMove, onPointerLeave: reset, onPointerCancel: reset },
  };
}
