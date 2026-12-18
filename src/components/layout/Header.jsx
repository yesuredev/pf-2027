import { useState } from "react";
import { NavLink } from "react-router-dom";
import styles from "./Header.module.scss";

export default function Header() {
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
        <NavLink to="/hero" aria-label="Home" />
        <span>JUHANLEE</span>
      </div>
      <nav aria-label="Main navigation">
        <NavLink to="/showroom">Showroom</NavLink>
        <NavLink to="/designsystem">Designsystem</NavLink>
        <span>Offscreen</span>
        <button
          type="button"
          className={styles.themeToggle}
          onClick={toggleTheme}
          aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
        >
          {isDark ? "Light" : "Dark"}
        </button>
      </nav>
      <div className={styles.hamburger}>
        <span>
          Design Engineer
          <br />
          Seoul, Korea.
        </span>
        <button type="button" hidden>open sitemap</button>
      </div>
    </header>
  );
}
