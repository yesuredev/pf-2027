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
    <header>
      <nav aria-label="Main navigation">
        <NavLink to="/hero">Hero</NavLink>{" "}
        <NavLink to="/showroom">Showroom</NavLink>{" "}
        <NavLink to="/designsystem">Design System</NavLink>
      </nav>
      <button
        type="button"
        className={styles.themeToggle}
        onClick={toggleTheme}
        aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      >
        {isDark ? "Light" : "Dark"}
      </button>
    </header>
  );
}
