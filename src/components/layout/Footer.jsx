import { Link } from "react-router-dom";
import useMagnetic from "../../hooks/useMagnetic.js";
import figma from "../../assets/icons/figma.svg";
import styles from "./Footer.module.scss";

function MagneticLink({ as: Component = Link, children, ...props }) {
  const { targetRef, areaProps } = useMagnetic();

  return (
    <Component {...props} {...areaProps}>
      <span ref={targetRef}>{children}</span>
    </Component>
  );
}

function backToTop() {
  window.scrollTo({ top: 0, behavior: "instant" });
  document.querySelector("header a")?.focus({ preventScroll: true });
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.links}>
        <nav aria-label="Footer navigation">
          <MagneticLink to="/hero" state={{ skipIntro: true }}>Home</MagneticLink>
          <MagneticLink to="/showroom">Showroom</MagneticLink>
          <MagneticLink to="/designsystem">Designsystem</MagneticLink>
          <MagneticLink to="/offscreen/squash">Offscreen</MagneticLink>
        </nav>
        <div className={styles.contact}>
          seoul, korea.
          <MagneticLink as="a" data-cursor-text="Email Me" href="mailto:sheer@kakao.com" aria-label="Email">
            <span className={styles.mail} />
          </MagneticLink>
          <MagneticLink as="a" data-cursor-text="Open in Figma"
            href="https://www.figma.com/design/MhdjKP05wgVmWAHIaJA4hU/SEXY-YAMA"
            target="_blank" rel="noopener noreferrer" aria-label="Open portfolio in Figma">
            <img src={figma} width="16" height="16" alt="" />
          </MagneticLink>
        </div>
      </div>
      <div className={styles.bottom}>
        <small>© 2027 JUHANLEE</small>
        <button type="button" onClick={backToTop}>Back to top</button>
      </div>
    </footer>
  );
}
