import useMagnetic from "../../hooks/useMagnetic.js";
import styles from "./Button.module.scss";

export default function Button({ children, href, type = "button", className = "", ...props }) {
  const { targetRef, innerRef, overlayRef, areaProps } = useMagnetic();
  const Element = href == null ? "button" : "a";

  return (
    <span className={`${styles.area} ${className}`} {...areaProps}>
      <Element
        {...props}
        ref={targetRef}
        className={styles.button}
        href={href}
        type={href == null ? type : undefined}
      >
        <span ref={innerRef}>{children}</span>
        <span className={styles.fill} aria-hidden="true">
          <span ref={overlayRef}>{children}</span>
        </span>
      </Element>
    </span>
  );
}
