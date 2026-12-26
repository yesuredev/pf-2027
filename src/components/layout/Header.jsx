import { useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import useHeaderVisibility from "../../hooks/useHeaderVisibility.js";
import useMagnetic from "../../hooks/useMagnetic.js";
import GitActivity from "./GitActivity.jsx";
import styles from "./Header.module.scss";

function MagneticMenuItem({ children }) {
  const { targetRef, areaProps } = useMagnetic();

  return (
    <span className={styles.menuItem} {...areaProps}>
      <span ref={targetRef}>{children}</span>
    </span>
  );
}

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
  const headerRef = useHeaderVisibility();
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
    <header ref={headerRef} className={styles.header}>
      <div className={styles.logo}>
        <div className={styles.magneticArea} {...homeAreaProps}>
          <NavLink ref={homeTargetRef} to="/hero" state={{ skipIntro: true }} aria-label="Home" data-cursor-text="Home">
            <span ref={homeInnerRef} className={styles.homeIcon} />
          </NavLink>
        </div>
        <GitActivity />
      </div>
      <nav aria-label="Main navigation">
        <NavLink to="/showroom">Showroom</NavLink>
        <NavLink to="/designsystem">Designsystem</NavLink>
        <NavLink to="/offscreen/squash">Offscreen</NavLink>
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
          data-cursor-text="Open menu"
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
          data-cursor-text="Close menu"
          onClick={closeMenu}
        >
          <MenuIcon />
        </button>
        <nav aria-label="전체 메뉴">
          <ul className={styles.links}>
            <li>
              <MagneticMenuItem>
                <NavLink to="/" state={{ skipIntro: true }} onClick={closeMenu}>Home</NavLink>
              </MagneticMenuItem>
            </li>
            <li>
              <MagneticMenuItem>
                <NavLink to="/showroom" onClick={closeMenu}>Showroom</NavLink>
              </MagneticMenuItem>
            </li>
            <li>
              <MagneticMenuItem>
                <NavLink to="/designsystem" onClick={closeMenu}>Designsystem</NavLink>
              </MagneticMenuItem>
            </li>
            <li>
              <MagneticMenuItem>Offscreen</MagneticMenuItem>
              <ul>
                <li><MagneticMenuItem><NavLink to="/offscreen/watercolor" onClick={closeMenu}>Watercolor</NavLink></MagneticMenuItem></li>
                <li>
                  <MagneticMenuItem>
                    <NavLink to="/offscreen/squash" onClick={closeMenu}>
                      Squash
                    </NavLink>
                  </MagneticMenuItem>
                </li>
                <li><MagneticMenuItem><NavLink to="/offscreen/vinyl" onClick={closeMenu}>Vinyl Record</NavLink></MagneticMenuItem></li>
              </ul>
            </li>
          </ul>
        </nav>
      </dialog>
    </header>
  );
}
