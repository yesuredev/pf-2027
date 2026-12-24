import { useEffect, useState } from "react";

export default function useActiveSection(container) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = [...container.current.querySelectorAll(":scope > section[id]")];
    function update() {
      const threshold = window.innerHeight * 0.4;
      const current = sections.findLast(section => section.getBoundingClientRect().top <= threshold);
      setActive((current ?? sections[0]).id);
    }

    const observer = new ResizeObserver(update);
    observer.observe(container.current);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [container]);

  return active;
}
