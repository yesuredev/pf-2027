import useSmoothScroll from "./hooks/useSmoothScroll.js";
import { BrowserRouter, Outlet, Route, Routes, useMatch } from "react-router-dom";
import DesignSystem from "./pages/DesignSystem/DesignSystem.jsx";
import Hero from "./pages/Hero/Hero.jsx";
import { Vinyl, Watercolor } from "./pages/Offscreen/Offscreen.jsx";
import Squash from "./pages/Squash/Squash.jsx";
import Showroom from "./pages/Showroom/Showroom.jsx";
import GetInTouch from "./components/common/GetInTouch.jsx";
import CustomCursor from "./components/interactions/CustomCursor.jsx";
import ScrollIndicator from "./components/interactions/ScrollIndicator.jsx";
import Header from "./components/layout/Header.jsx";

function Layout() {
  useSmoothScroll();
  const designSystem = useMatch("/designsystem");
  const showroom = useMatch("/showroom");
  return (
    <>
      <Header />
      <CustomCursor />
      {!showroom && !designSystem && <ScrollIndicator />}
      <Outlet />
      <GetInTouch />
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Hero />} />
          <Route path="hero" element={<Hero />} />
          <Route path="offscreen/squash" element={<Squash />} />
          <Route path="offscreen/vinyl" element={<Vinyl />} />
          <Route path="offscreen/watercolor" element={<Watercolor />} />
          <Route path="showroom" element={<Showroom />} />
          <Route path="designsystem" element={<DesignSystem />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
