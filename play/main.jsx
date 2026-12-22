import { createRoot } from "react-dom/client";
import "./main.scss";
import Squash from "../src/components/games/squash/Squash.jsx";

const theme = window.matchMedia("(prefers-color-scheme: dark)");
function syncTheme() {
  document.documentElement.dataset.theme = theme.matches ? "dark" : "light";
}
syncTheme();
theme.addEventListener("change", syncTheme);

createRoot(document.getElementById("root")).render(<Squash />);
