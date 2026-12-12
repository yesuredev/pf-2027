import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header>
      <nav aria-label="Main navigation">
        <NavLink to="/hero">Hero</NavLink>{" "}
        <NavLink to="/showroom">Showroom</NavLink>{" "}
        <NavLink to="/designsystem">Design System</NavLink>
      </nav>
    </header>
  );
}
