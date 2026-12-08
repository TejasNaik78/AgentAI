import Hero from "../hero/Hero";
import HowItWorksPipeline from "./HowItWorksPipeline";
import Agents from "../agents/Agents";
import FeaturesSection from "../features/FeaturesSection";
import AboutSection from "../about/AboutSection";
import Footer from "../footer/Footer";

export default function LandingExperience() {
  return (
    <main className="relative overflow-hidden bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      {/* ── Hero Section ── */}
      <Hero />

      {/* ── How Solaraith Works Dynamic Pipeline ── */}
      <HowItWorksPipeline />

      {/* ── Solaraith Agents ── */}
      <Agents />

      {/* ── Features Section ── */}
      <FeaturesSection />

      {/* ── About Section ── */}
      <AboutSection />

      {/* ── Footer ── */}
      <Footer />
    </main>
  );
}

