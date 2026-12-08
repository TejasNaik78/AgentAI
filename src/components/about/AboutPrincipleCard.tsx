import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface PrincipleItem {
  index: string;
  title: string;
  description: string;
  badge: string;
  image: string;
  accent: "cyan" | "indigo" | "violet";
  accentText: string;
  glowColor: string;
  borderColor: string;
}

interface AboutPrincipleCardProps {
  principle: PrincipleItem;
  index: number;
  isVisible: boolean;
}

export default function AboutPrincipleCard({
  principle,
  index,
  isVisible,
}: AboutPrincipleCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      custom={index}
      initial={{ opacity: 0, y: 24, x: 12 }}
      animate={
        isVisible
          ? { opacity: 1, y: 0, x: 0 }
          : prefersReducedMotion
          ? { opacity: 1, y: 0, x: 0 }
          : { opacity: 0, y: 24, x: 12 }
      }
      transition={{
        duration: 0.55,
        ease: [0.16, 1, 0.3, 1],
        delay: 0.18 + index * 0.14,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative overflow-hidden rounded-[20px] border border-white/[0.06] bg-[#0F0A20]/85 p-4.5 sm:p-5 shadow-lg backdrop-blur-xl transition-all duration-300 ${principle.borderColor}`}
      style={{
        transform:
          isHovered && !prefersReducedMotion
            ? "translateY(-3px)"
            : "translateY(0)",
        boxShadow: isHovered
          ? "0 10px 30px rgba(168,85,247,0.12)"
          : "0 4px 20px rgba(0,0,0,0.4)",
        borderColor: isHovered ? "rgba(168,85,247,0.35)" : "rgba(255,255,255,0.06)",
        backgroundColor: isHovered ? "#150F2C" : "rgba(15, 10, 32, 0.85)",
        transition:
          "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.25s ease",
      }}
    >
      {/* Top Glass Shimmer */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/15 to-transparent" />

      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
        {/* Left Text Block */}
        <div className="flex-1 min-w-0">
          {/* Top Metadata */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className={`font-mono text-[10px] sm:text-xs font-bold tracking-widest ${principle.accentText}`}>
              {principle.index}
            </span>
            <span className="rounded-full border border-white/10 bg-[#A855F7]/10 px-2.5 py-0.5 font-mono text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-[#C084FC]">
              {principle.badge}
            </span>
          </div>

          {/* Card Title */}
          <h3 className="text-sm sm:text-base font-bold uppercase tracking-[0.06em] text-[#F8FAFC]">
            {principle.title}
          </h3>

          {/* Description */}
          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#94A3B8]">
            {principle.description}
          </p>

          {/* Dynamic Bottom Accent Line */}
          <div className="mt-3 flex items-center gap-2">
            <div
              className="h-px bg-gradient-to-r from-[#A855F7] via-[#8B5CF6] to-transparent transition-all duration-300"
              style={{
                width: isHovered ? "3.5rem" : "1.8rem",
                opacity: isHovered ? 1 : 0.4,
              }}
            />
          </div>
        </div>

        {/* Right 3D Visual Preview Thumbnail */}
        <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/60 shadow-inner">
          <img
            src={principle.image}
            alt={principle.title}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <div className="pointer-events-none absolute inset-0 bg-[#A855F7]/5 mix-blend-color" />
        </div>
      </div>
    </motion.div>
  );
}
