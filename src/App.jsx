import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import DesignSystem from "./pages/DesignSystem/DesignSystem.jsx";
import Hero from "./pages/Hero/Hero.jsx";
import Showroom from "./pages/Showroom/Showroom.jsx";
import ScrollIndicator from "./components/interactions/ScrollIndicator.jsx";
import Header from "./components/layout/Header.jsx";

function Layout() {
  return (
    <>
      <Header />
      <ScrollIndicator />
      <Outlet />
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
          <Route path="showroom" element={<Showroom />} />
          <Route path="designsystem" element={<DesignSystem />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
