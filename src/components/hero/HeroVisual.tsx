import { motion, useReducedMotion } from "framer-motion";

export default function HeroVisual() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
    >
      {/* ── Subtle Cyan, Indigo & Purple Atmospheric Depth ── */}
      <div className="absolute h-[600px] w-[1100px] rounded-full bg-gradient-to-r from-cyan-500/5 via-indigo-500/6 to-purple-500/5 blur-[160px]" />
      <div className="absolute h-[380px] w-[750px] rounded-full bg-indigo-500/6 blur-[130px]" />
      <div className="absolute h-[250px] w-[500px] rounded-full bg-cyan-500/5 blur-[100px]" />

      {/* ── FULL-SIZE 3D Software Engineering System Backdrop (Opacity 0.14) ── */}
      <motion.div
        animate={
          prefersReducedMotion
            ? {}
            : {
                y: [0, -8, 0],
                scale: [1, 1.012, 1],
              }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative mx-auto w-[92vw] max-w-[1600px] h-[82vh] lg:h-[88vh] flex items-center justify-center opacity-[0.14] transition-opacity duration-700 select-none"
        style={{
          maskImage:
            "radial-gradient(ellipse 82% 76% at 50% 50%, black 45%, transparent 92%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 82% 76% at 50% 50%, black 45%, transparent 92%)",
        }}
      >
        {/* 3D Isometric Software Platform Asset */}
        <div className="relative h-full w-full flex items-center justify-center">
          <img
            src="/images/hero/hero-isometric.jpg"
            alt="Solaraith Autonomous AI Engineering System"
            className="h-full w-full object-contain object-center filter brightness-[1.08] contrast-[1.05]"
            loading="eager"
          />

          {/* Living Animated Cyan, Indigo & Purple Circuit Data Lines */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
            viewBox="0 0 1200 675"
            fill="none"
          >
            {/* Left-to-Center Architecture Stream (Cyan) */}
            <motion.path
              d="M 180 370 L 360 370 L 450 415 L 600 415"
              stroke="#06b6d4"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              animate={
                prefersReducedMotion
                  ? {}
                  : {
                      strokeDashoffset: [0, -56],
                    }
              }
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "linear",
              }}
            />
            {/* Center-to-Right Deployment Stream (Indigo) */}
            <motion.path
              d="M 600 415 L 750 415 L 840 370 L 1020 370"
              stroke="#6366f1"
              strokeWidth="1.5"
              strokeDasharray="6 8"
              animate={
                prefersReducedMotion
                  ? {}
                  : {
                      strokeDashoffset: [0, 56],
                    }
              }
              transition={{
                duration: 4.5,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* Vertical Microservice Link (Purple) */}
            <motion.path
              d="M 450 415 L 450 490 L 600 490"
              stroke="#a855f7"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              animate={
                prefersReducedMotion
                  ? {}
                  : {
                      strokeDashoffset: [0, -40],
                    }
              }
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* Subtle Node Highlights */}
            <circle cx="450" cy="415" r="3.5" fill="#06b6d4" className="animate-pulse" />
            <circle cx="600" cy="415" r="4" fill="#6366f1" />
            <circle cx="750" cy="415" r="3.5" fill="#a855f7" className="animate-pulse" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
