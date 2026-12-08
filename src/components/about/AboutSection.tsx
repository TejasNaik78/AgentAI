import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import AboutVisual from "./AboutVisual";
import AboutPrincipleCard, { type PrincipleItem } from "./AboutPrincipleCard";
import AboutTrustPanel from "./AboutTrustPanel";
import { fastScrollTo } from "../../hooks/useScroll";

const principles: PrincipleItem[] = [
  {
    index: "01 — PRINCIPLE",
    title: "INTELLIGENT BY DESIGN",
    description:
      "Specialized AI agents handle different stages of software engineering while sharing context across the entire system.",
    badge: "SPECIALIZED ROLES",
    image: "/images/about/card-brain.jpg",
    accent: "violet",
    accentText: "text-[#C084FC]",
    glowColor: "rgba(168,85,247,0.12)",
    borderColor: "hover:border-[#A855F7]/40",
  },
  {
    index: "02 — PRINCIPLE",
    title: "ONE CONNECTED WORKFLOW",
    description:
      "Requirements, architecture, development, testing, review, and shadow work as one coordinated pipeline.",
    badge: "COORDINATED PIPELINE",
    image: "/images/about/card-pipeline.jpg",
    accent: "indigo",
    accentText: "text-[#C084FC]",
    glowColor: "rgba(168,85,247,0.12)",
    borderColor: "hover:border-[#A855F7]/40",
  },
  {
    index: "03 — PRINCIPLE",
    title: "BUILT FOR REAL SOFTWARE",
    description:
      "Solaraith focuses on practical engineering outcomes — not just generating code, but helping move projects toward production.",
    badge: "PRODUCTION READY",
    image: "/images/about/card-rocket.jpg",
    accent: "violet",
    accentText: "text-[#C084FC]",
    glowColor: "rgba(168,85,247,0.12)",
    borderColor: "hover:border-[#A855F7]/40",
  },
];

const leftItemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (custom: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut" as const,
      delay: custom * 0.08,
    },
  }),
};

export default function AboutSection() {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [mouseCoords, setMouseCoords] = useState({ x: -200, y: -200 });
  const [isHoveringSection, setIsHoveringSection] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  // IntersectionObserver: reset on exit, replay on every re-entry
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.08,
        rootMargin: "-40px 0px -40px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visible = prefersReducedMotion ? true : isVisible;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouseCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const id = href.substring(1);
    const target = document.getElementById(id);
    if (target) {
      const navbarOffset = 105;
      const targetTop =
        target.getBoundingClientRect().top + window.scrollY - navbarOffset;
      fastScrollTo(targetTop, 300);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHoveringSection(true)}
      onMouseLeave={() => setIsHoveringSection(false)}
      className="relative z-10 scroll-mt-28 border-b border-[#2A1E4A] bg-[#090514] px-4 py-20 sm:px-8 sm:py-28 lg:px-16 lg:py-36 transition-all duration-300 overflow-hidden"
    >
      {/* Subtle purple cursor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A855F7]/6 blur-[100px] transition-opacity duration-500"
        style={{
          left: mouseCoords.x,
          top: mouseCoords.y,
          width: "420px",
          height: "420px",
          opacity: isHoveringSection ? 1 : 0,
        }}
      />

      {/* Background Atmosphere & Ambient Light Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Subtle grid lines with lavender tint */}
        <div className="absolute inset-0 opacity-[0.4] [background-image:linear-gradient(rgba(168,85,247,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.03)_1px,transparent_1px)] [background-size:48px_48px]" />
        
        {/* Soft atmospheric gradient glows */}
        <div className="absolute left-1/6 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A855F7]/6 blur-[140px]" />
        <div className="absolute right-1/3 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8B5CF6]/6 blur-[130px]" />
        <div className="absolute left-1/2 bottom-5 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-[#A855F7]/4 blur-[150px]" />
      </div>

      <div className="mx-auto max-w-[1440px]">
        {/* ==========================================================
            1. MAIN ABOUT AREA — 3-COLUMN COMPOSITION
            ========================================================== */}
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr_1.15fr] lg:gap-8 xl:gap-12">
          
          {/* ── LEFT: Typography & CTAs ── */}
          <div className="max-w-xl">
            {/* Eyebrow */}
            <motion.p
              custom={0}
              variants={leftItemVariants}
              initial="hidden"
              animate={visible ? "visible" : "hidden"}
              className="mb-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.26em] text-[#C084FC] sm:text-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C084FC] shadow-[0_0_8px_rgba(192,132,252,0.6)]" />
              ABOUT SOLARAITH
            </motion.p>

            {/* Main Headline */}
            <motion.h2
              custom={1}
              variants={leftItemVariants}
              initial="hidden"
              animate={visible ? "visible" : "hidden"}
              className="text-4xl font-medium leading-[0.98] tracking-[-0.045em] text-[#F8FAFC] sm:text-5xl lg:text-[3.25rem] xl:text-[3.6rem]"
            >
              Software
              <br />
              Engineering,
              <br />
              <span className="bg-gradient-to-r from-[#818CF8] via-[#C084FC] to-[#E879F9] bg-clip-text text-transparent">
                Reimagined With AI.
              </span>
            </motion.h2>

            {/* Description */}
            <motion.p
              custom={2}
              variants={leftItemVariants}
              initial="hidden"
              animate={visible ? "visible" : "hidden"}
              className="mt-6 text-sm leading-relaxed text-[#94A3B8] sm:text-base sm:leading-7"
            >
              Solaraith brings specialized AI agents together into one coordinated
              engineering system — turning ideas and requirements into designed,
              built, tested, reviewed, and production-ready software.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              custom={3}
              variants={leftItemVariants}
              initial="hidden"
              animate={visible ? "visible" : "hidden"}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Link
                to="/dashboard/new"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#A855F7] px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_4px_14px_rgba(168,85,247,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_6px_20px_rgba(168,85,247,0.4)]"
              >
                Explore Services
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <a
                href="#workflow"
                onClick={(e) => scrollToSection(e, "#workflow")}
                className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-5 py-3 text-xs sm:text-sm font-semibold text-[#F8FAFC] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A855F7]/40 hover:bg-white/[0.06] hover:text-white"
              >
                View Workflow
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8] transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </motion.div>
          </div>

          {/* ── CENTER: 3D Centerpiece Visual ── */}
          <div className="flex justify-center">
            <AboutVisual isVisible={visible} />
          </div>

          {/* ── RIGHT: 3 Principle Cards Stack ── */}
          <div className="flex flex-col gap-3.5">
            {principles.map((principle, index) => (
              <AboutPrincipleCard
                key={principle.index}
                principle={principle}
                index={index}
                isVisible={visible}
              />
            ))}
          </div>

        </div>

        {/* ==========================================================
            3. LOWER INFORMATION & TRUST AREA
            ========================================================== */}
        <AboutTrustPanel isVisible={visible} />

      </div>
    </section>
  );
}
