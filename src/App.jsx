import { BrowserRouter, Route, Routes } from "react-router-dom";
import DesignSystem from "./pages/DesignSystem/DesignSystem.jsx";
import Hero from "./pages/Hero/Hero.jsx";
import Showroom from "./pages/Showroom/Showroom.jsx";

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route path="/hero" element={<Hero />} />
        <Route path="/showroom" element={<Showroom />} />
        <Route path="/designsystem" element={<DesignSystem />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
