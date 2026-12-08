import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Quote, Plus } from "lucide-react";
import { Link } from "react-router-dom";

interface AboutTrustPanelProps {
  isVisible: boolean;
}

export default function AboutTrustPanel({ isVisible }: AboutTrustPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const [statCount, setStatCount] = useState(0);

  // Animated Counter for "120+"
  useEffect(() => {
    if (!isVisible) {
      setStatCount(0);
      return;
    }

    if (prefersReducedMotion) {
      setStatCount(120);
      return;
    }

    let start = 0;
    const end = 120;
    const duration = 1200;
    const stepTime = 20;
    const totalSteps = duration / stepTime;
    const increment = end / totalSteps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setStatCount(end);
        clearInterval(timer);
      } else {
        setStatCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [isVisible, prefersReducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={
        isVisible
          ? { opacity: 1, y: 0 }
          : prefersReducedMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 30 }
      }
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
      className="mt-12 lg:mt-16 overflow-hidden rounded-3xl border border-white/[0.06] bg-[#0F0A20]/75 p-6 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
    >
      {/* Upper 3 Areas Grid */}
      <div className="grid gap-8 lg:grid-cols-3 lg:gap-8 lg:divide-x lg:divide-white/[0.07]">
        
        {/* ==========================================================
            AREA 1 — 3D GLOBE & WORLDWIDE REACH
            ========================================================== */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 lg:pr-6">
          {/* 3D Globe Visual */}
          <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black/60 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
            <img
              src="/images/about/globe.jpg"
              alt="Worldwide Projects Globe"
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-110"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060f] via-transparent to-[#A855F7]/10" />
            <div className="pointer-events-none absolute inset-0 bg-[#A855F7]/5 mix-blend-color" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-full w-full rounded-full border border-[#A855F7]/30 animate-pulse" />
            </div>
          </div>

          {/* Location & CTA */}
          <div className="flex-1 text-center sm:text-left lg:text-center xl:text-left">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#C084FC]">
              AVAILABLE FOR WORLDWIDE PROJECTS
            </p>
            <h4 className="mt-1 text-lg sm:text-xl font-bold text-white leading-tight">
              Based in{" "}
              <span className="text-[#C084FC]">Montreal</span>,{" "}
              <span className="text-[#A855F7]">Canada</span>
            </h4>

            <Link
              to="/dashboard/new"
              className="group mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/30 bg-[#A855F7]/10 px-4 py-1.5 text-xs font-semibold text-[#C084FC] transition-all duration-300 hover:border-[#A855F7] hover:bg-[#A855F7]/20 hover:text-white"
            >
              Start a Project
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* ==========================================================
            AREA 2 — CLIENT TRUST & METRIC STATISTIC
            ========================================================== */}
        <div className="flex flex-col justify-between lg:px-6">
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Trusted by{" "}
            <span className="font-semibold text-white">120+ clients</span> across
            4 industries — shipping AI from idea to production in{" "}
            <span className="font-semibold text-[#C084FC]">8–10 weeks</span>.
          </p>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                {statCount}
                <span className="text-[#C084FC]">+</span>
              </span>
              <p className="font-mono text-[9px] uppercase tracking-widest text-white/50 mt-0.5">
                COMPLETED AI DEPLOYMENTS
              </p>
            </div>

            {/* Avatar Stack */}
            <div className="flex items-center -space-x-2">
              {[
                "from-cyan-400 to-blue-600",
                "from-indigo-400 to-purple-600",
                "from-purple-400 to-pink-600",
                "from-blue-400 to-cyan-600",
                "from-emerald-400 to-teal-600",
              ].map((gradient, i) => (
                <div
                  key={i}
                  className={`h-7 w-7 rounded-full border-2 border-[#04060f] bg-gradient-to-tr ${gradient} shadow-sm flex items-center justify-center text-[9px] font-bold text-white`}
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#04060f] bg-white/10 text-[10px] font-bold">
                <Plus className="h-3 w-3 text-[#C084FC]" />
              </div>
            </div>
          </div>
        </div>

        {/* ==========================================================
            AREA 3 — AI HUMANOID TESTIMONIAL
            ========================================================== */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 lg:pl-6">
          {/* 3D Humanoid AI Avatar */}
          <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-2xl border border-[#A855F7]/20 bg-black/60 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
            <img
              src="/images/about/ai-avatar.jpg"
              alt="Ava Collins AI Avatar"
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-110"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-[#A855F7]/5 mix-blend-color" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060f] via-transparent to-transparent" />
          </div>

          {/* Testimonial Quote */}
          <div className="flex-1 text-center sm:text-left lg:text-center xl:text-left">
            <div className="flex items-center justify-center sm:justify-start lg:justify-center xl:justify-start gap-1 text-[#A855F7] mb-1">
              <Quote className="h-4 w-4 fill-current" />
            </div>

            <p className="text-xs sm:text-sm italic leading-snug text-white/90 font-medium">
              “Good AI feels obvious — because the hard work is hidden.”
            </p>

            <div className="mt-2.5">
              <p className="text-xs font-bold text-white">Ava Collins</p>
              <p className="font-mono text-[9px] text-[#C084FC]">
                AgentAI's Design Lead
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* ==========================================================
          BOTTOM TRUSTED BRANDS STRIP
          ========================================================== */}
      <div className="mt-8 pt-6 border-t border-white/[0.07] flex flex-col md:flex-row items-center justify-between gap-6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-white/40 shrink-0">
          Trusted by 100+ top-tier brands
        </p>

        {/* Minimalist Tech Brand Logos */}
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-60 transition-opacity hover:opacity-90">
          {/* Logo 1 */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-white/80 text-sm">
            <div className="h-4 w-4 rounded-sm bg-gradient-to-tr from-[#8B5CF6]/70 to-[#C084FC]/70" />
            <span>NEXUS</span>
          </div>

          {/* Logo 2 */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-white/80 text-sm">
            <div className="h-4 w-4 rounded-full border border-[#C084FC]/60 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-[#C084FC]/60" />
            </div>
            <span>SYNAPSE</span>
          </div>

          {/* Logo 3 */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-white/80 text-sm">
            <div className="h-4 w-4 rotate-45 bg-[#8B5CF6]/60" />
            <span>KINETIC</span>
          </div>

          {/* Logo 4 */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-white/80 text-sm">
            <div className="h-4 w-4 rounded-sm border-2 border-[#C084FC]/60" />
            <span>QUANTUM</span>
          </div>

          {/* Logo 5 */}
          <div className="flex items-center gap-1.5 font-bold tracking-tight text-white/80 text-sm">
            <div className="h-4 w-4 rounded-full bg-gradient-to-r from-[#8B5CF6]/70 to-[#C084FC]/70" />
            <span>APEX_AI</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
