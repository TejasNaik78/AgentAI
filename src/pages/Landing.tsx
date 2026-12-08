import { useEffect } from "react";

import LandingExperience from "../components/landing/LandingExperience";

export default function Landing() {
  useEffect(() => {
    const hash = window.location.hash;

    if (!hash) return;

    const id = hash.substring(1);

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return;

      const navbarOffset = 105;
      const targetTop =
        target.getBoundingClientRect().top +
        window.scrollY -
        navbarOffset;

      window.scrollTo({
        top: targetTop,
        behavior: "auto",
      });
    };

    // Execute immediately and once more on next animation frame if DOM reflows
    scrollToTarget();
    const frameId = requestAnimationFrame(scrollToTarget);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, []);

  return <LandingExperience />;
}