import { useState, useEffect } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import HeroBackground from "./HeroBackground";
import HeroStats from "./HeroStats";
import { fastScrollTo } from "../../hooks/useScroll";

/* ─────────────────────────────────────────────
   ANIMATION VARIANTS (From Source HTML)
───────────────────────────────────────────── */
const revealVariants: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
      delay: custom * 0.09,
    },
  }),
};

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 5;
      const y = (e.clientY / innerHeight - 0.5) * 5;
      setMouseOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [prefersReducedMotion]);

  const scrollToSection = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    const target = document.getElementById(sectionId);
    if (target) {
      const navbarOffset = 105;
      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - navbarOffset;
      fastScrollTo(targetTop, 300);
    }
  };

  return (
    <section id="hero" className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-black text-[#F8FAFC] pt-28 pb-8 sm:pt-32 sm:pb-12 transition-colors duration-300">
      
      {/* ── 1. Background Video + Atmospheric Cool Purple Waves & Moving Particles ── */}
      <HeroBackground mouseOffset={mouseOffset} />

      {/* ── 2. Centered Main Hero Content (Matching Source Proportions) ── */}
      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8 text-center my-auto flex flex-col items-center">
        
        {/* Eyebrow */}
        <motion.div
          custom={0}
          variants={revealVariants}
          initial="hidden"
          animate="visible"
          className="mb-5 sm:mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/25 bg-[#15162B]/85 px-4 py-1.5 shadow-[0_0_16px_rgba(34,211,238,0.12)] backdrop-blur-md select-none"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
          <span
            className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase"
            style={{
              background: "linear-gradient(90deg, #22D3EE 0%, #8B5CF6 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            BUILD WHAT COMES NEXT
          </span>
        </motion.div>

        <motion.h1
          custom={1}
          variants={revealVariants}
          initial="hidden"
          animate="visible"
          className="text-center text-white text-[2.4rem] sm:text-[3.5rem] md:text-[4.3rem] lg:text-[4.85rem] font-semibold leading-[1.08] tracking-[-0.035em] mb-5 max-w-4xl mx-auto drop-shadow-[0_2px_18px_rgba(0,0,0,0.8)]"
          style={{
            fontFamily: "'Inter', -apple-system, sans-serif",
          }}
        >
          <span className="block sm:whitespace-nowrap">
            Let Your{" "}
            <span
              className="font-bold"
              style={{
                background: "linear-gradient(95deg, #38BDF8 0%, #A5B4FC 48%, #E879F9 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 0 28px rgba(56,189,248,0.45))",
              }}
            >
              AI Engineering
            </span>
          </span>
          <span className="block">
            <span
              className="font-bold"
              style={{
                background: "linear-gradient(95deg, #38BDF8 0%, #A5B4FC 48%, #E879F9 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter: "drop-shadow(0 0 28px rgba(56,189,248,0.45))",
              }}
            >
              Team
            </span>
          </span>
          <span className="block mt-2">
            Take It From Here.
          </span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          custom={2}
          variants={revealVariants}
          initial="hidden"
          animate="visible"
          className="max-w-[540px] text-sm sm:text-base md:text-[16.5px] leading-[1.62] text-[#d0d0d0]/90 font-normal mb-8 sm:mb-9"
          style={{
            fontFamily: "'Inter', -apple-system, sans-serif",
          }}
        >
          From idea to production, Solaraith coordinates the entire software
          engineering lifecycle.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          custom={3}
          variants={revealVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
        >
          <Link
            to="/dashboard/new"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366F1] via-[#7C3AED] to-[#8B5CF6] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(99,102,241,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_35px_rgba(139,92,246,0.5)] hover:brightness-110 active:translate-y-0"
          >
            Launch Workspace
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>

          <a
            href="#agents"
            onClick={(e) => scrollToSection(e, "agents")}
            className="group inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-7 py-3.5 text-sm font-medium text-[#F8FAFC] shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22D3EE]/40 hover:bg-white/[0.08] hover:text-[#22D3EE] active:translate-y-0"
          >
            Explore Agents
            <ChevronRight className="h-4 w-4 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#22D3EE]" />
          </a>
        </motion.div>

      </div>

      {/* ── 3. Bottom Stats Footer Row (Solaraith Metrics) ── */}
      <HeroStats />

    </section>
  );
}
