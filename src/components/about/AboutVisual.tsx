import { motion, useReducedMotion } from "framer-motion";

interface AboutVisualProps {
  isVisible: boolean;
}

export default function AboutVisual({ isVisible }: AboutVisualProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={
        isVisible
          ? { opacity: 1, scale: 1 }
          : prefersReducedMotion
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 0.88 }
      }
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="relative flex items-center justify-center py-4 lg:py-0"
    >
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
        <div className="h-[320px] w-[320px] rounded-full bg-[#A855F7]/10 blur-[90px]" />
        <div className="absolute h-[240px] w-[240px] rounded-full bg-[#8B5CF6]/8 blur-[80px]" />
      </div>

      {/* Floating 3D Container */}
      <motion.div
        animate={
          prefersReducedMotion
            ? {}
            : {
                y: [0, -10, 0],
              }
        }
        transition={{
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="group relative w-full max-w-[420px] overflow-hidden rounded-[22px] border border-[#A855F7]/15 bg-[#0F0A20]/90 p-3.5 shadow-[0_0_50px_rgba(168,85,247,0.12)] backdrop-blur-2xl transition-all duration-500 hover:border-[#A855F7]/40 hover:shadow-[0_0_60px_rgba(168,85,247,0.22)]"
      >
        {/* Holographic Top Rim Highlight */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/40 to-transparent" />

        {/* 3D Visual Artwork */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-black/60">
          <img
            src="/images/about/centerpiece.jpg"
            alt="Solaraith AI Processor Core"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {/* Holographic Scanline & Shimmer Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050814] via-transparent to-purple-500/5 opacity-60" />

          {/* Floating Energy Rings Overlay */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={
                prefersReducedMotion
                  ? {}
                  : {
                      rotate: 360,
                    }
              }
              transition={{
                duration: 25,
                repeat: Infinity,
                ease: "linear",
              }}
              className="h-[88%] w-[88%] rounded-full border border-dashed border-[#C084FC]/20"
            />
            <motion.div
              animate={
                prefersReducedMotion
                  ? {}
                  : {
                      rotate: -360,
                    }
              }
              transition={{
                duration: 35,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute h-[74%] w-[74%] rounded-full border border-dotted border-[#8B5CF6]/20"
            />
          </div>

          {/* Bottom Info HUD Tag */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#0F0A20]/95 px-3 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
              </span>
              <span className="font-mono text-[9px] font-semibold uppercase tracking-widest text-[#C084FC]">
                AI CORE // SYNCHRONIZED
              </span>
            </div>
            <span className="font-mono text-[9px] text-[#94A3B8]">
              STATE / ACTIVE
            </span>
          </div>
        </div>

        {/* Outer Corner Accents */}
        <div className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-[#A855F7]/40" />
        <div className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-[#A855F7]/40" />
        <div className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#A855F7]/40" />
        <div className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#A855F7]/40" />
      </motion.div>
    </motion.div>
  );
}
