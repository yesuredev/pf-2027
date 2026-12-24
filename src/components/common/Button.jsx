import useMagnetic from "../../hooks/useMagnetic.js";
import styles from "./Button.module.scss";

export default function Button({ children, href, type = "button", className = "", magnetic = true, ...props }) {
  const { targetRef, innerRef, overlayRef, areaProps } = useMagnetic();
  const Element = href == null ? "button" : "a";

  const button = (
    <Element
      {...props}
      ref={targetRef}
      className={magnetic ? styles.button : `${styles.button} ${className}`}
      href={href}
      type={href == null ? type : undefined}
    >
      <span ref={innerRef}>{children}</span>
      <span className={styles.fill} aria-hidden="true">
        <span ref={overlayRef}>{children}</span>
      </span>
    </Element>
  );

  if (!magnetic) return button;

  return (
    <span className={`${styles.area} ${className}`} {...areaProps}>
      {button}
    </span>
  );
}
