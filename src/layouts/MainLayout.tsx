import { useEffect } from "react";
import { motion } from "framer-motion";
import { Outlet, useLocation } from "react-router-dom";

import { Navbar } from "../components/navbar";
import AnimatedBackground from "../components/effects/AnimatedBackground";
import { AudioProvider, useIntroAudio } from "../hooks/useIntroAudio";

function MainLayoutContent() {
  const location = useLocation();
  useIntroAudio(); // Initialize intro audio once for the entire website

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  const isDashboard =
    location.pathname.startsWith("/dashboard") || location.pathname === "/login";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">

      {/* Animated Background */}
      <AnimatedBackground />

      {/* Navbar - Hide on Dashboard */}
      {!isDashboard && <Navbar />}

      {/* Page Content */}
      <main className="relative z-10">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            ease: "easeOut",
          }}
        >
          <Outlet />
        </motion.div>
      </main>

    </div>
  );
}

export default function MainLayout() {
  return (
    <AudioProvider>
      <MainLayoutContent />
    </AudioProvider>
  );
}