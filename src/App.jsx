import { useLayoutEffect } from "react";
import useSmoothScroll from "./hooks/useSmoothScroll.js";
import { BrowserRouter, Outlet, Route, Routes, useLocation, useMatch, useNavigationType } from "react-router-dom";
import DesignSystem from "./pages/DesignSystem/DesignSystem.jsx";
import Hero from "./pages/Hero/Hero.jsx";
import { Vinyl, Watercolor } from "./pages/Offscreen/Offscreen.jsx";
import Squash from "./pages/Squash/Squash.jsx";
import Showroom from "./pages/Showroom/Showroom.jsx";
import GetInTouch from "./components/common/GetInTouch.jsx";
import CustomCursor from "./components/interactions/CustomCursor.jsx";
import ScrollIndicator from "./components/interactions/ScrollIndicator.jsx";
import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";

// 다음 페이지가 레이아웃을 측정하기 전에 스크롤 위치부터 맞춘다.
function RouteScrollReset() {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== "POP" && !hash) {
      if (document.activeElement?.closest("footer")) {
        document.querySelector("header a")?.focus({ preventScroll: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [key, hash, navigationType]);

  return null;
}

function Layout() {
  useSmoothScroll();
  const designSystem = useMatch("/designsystem");
  const showroom = useMatch("/showroom");
  return (
    <>
      <RouteScrollReset />
      <Header />
      <CustomCursor />
      {!showroom && !designSystem && <ScrollIndicator />}
      <Outlet />
      <div>
        <GetInTouch />
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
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
