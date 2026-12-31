import { Link } from "react-router-dom";
import useMagnetic from "../../hooks/useMagnetic.js";
import styles from "./GetInTouch.module.scss";

function setFillOrigin(event) {
  const bubble = event.currentTarget;
  const rect = bubble.getBoundingClientRect();
  bubble.style.setProperty("--x", `${event.clientX - rect.left}px`);
  bubble.style.setProperty("--y", `${event.clientY - rect.top}px`);
}

export default function GetInTouch() {
  const { targetRef, innerRef, areaProps } = useMagnetic();

  return (
    <section className={styles.contact} {...areaProps}>
      <Link
        to="/get-in-touch"
        data-cursor-text="Email Me"
        className={styles.bubble}
        ref={targetRef}
        onPointerEnter={setFillOrigin}
        onPointerLeave={setFillOrigin}
      >
        <h2 ref={innerRef}>Get in touch</h2>
      </Link>
    </section>
  );
}
