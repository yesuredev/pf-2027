import { useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import useMagnetic from "../../hooks/useMagnetic.js";
import styles from "./Header.module.scss";

function MenuIcon() {
  return (
    <span className={styles.menuIcon} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

export default function Header() {
  const {
    targetRef: homeTargetRef,
    innerRef: homeInnerRef,
    areaProps: homeAreaProps,
  } = useMagnetic();
  const {
    targetRef: themeTargetRef,
    innerRef: themeInnerRef,
    areaProps: themeAreaProps,
  } = useMagnetic();
  const menuRef = useRef(null);
  const closeMenu = () => menuRef.current.close();
  const [isDark, setIsDark] = useState(
    () => document.documentElement.dataset.theme === "dark",
  );

  function toggleTheme() {
    document.documentElement.dataset.theme = isDark ? "light" : "dark";
    setIsDark(!isDark);
  }

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <div className={styles.magneticArea} {...homeAreaProps}>
          <NavLink ref={homeTargetRef} to="/hero" aria-label="Home">
            <span ref={homeInnerRef} className={styles.homeIcon} />
          </NavLink>
        </div>
        <span>JUHANLEE</span>
      </div>
      <nav aria-label="Main navigation">
        <NavLink to="/showroom">Showroom</NavLink>
        <NavLink to="/designsystem">Designsystem</NavLink>
        <span>Offscreen</span>
        <div className={styles.magneticArea} {...themeAreaProps}>
          <button
            ref={themeTargetRef}
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
          >
            <span ref={themeInnerRef}>{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>
      </nav>
      <div className={styles.hamburger}>
        <span>
          Design Engineer
          <br />
          Seoul, Korea.
        </span>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="메뉴 열기"
          aria-haspopup="dialog"
          onClick={() => menuRef.current.showModal()}
        >
          <MenuIcon />
        </button>
      </div>
      <dialog ref={menuRef} className={styles.sitemap} aria-label="전체 메뉴">
        <button
          type="button"
          className={styles.closeButton}
          aria-label="메뉴 닫기"
          onClick={closeMenu}
        >
          <MenuIcon />
        </button>
        <nav aria-label="전체 메뉴">
          <ul className={styles.links}>
            <li><NavLink to="/" onClick={closeMenu}>Home</NavLink></li>
            <li><NavLink to="/showroom" onClick={closeMenu}>Showroom</NavLink></li>
            <li><NavLink to="/designsystem" onClick={closeMenu}>Designsystem</NavLink></li>
            <li>
              <span>Offscreen</span>
              <ul>
                <li>Water color</li>
                <li>Squash</li>
                <li>Vinyl Record</li>
              </ul>
            </li>
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
