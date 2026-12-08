import { motion } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Database,
  GitBranch,
  ShieldCheck,
  Rocket,
  Sparkles,
  Workflow,
} from "lucide-react";

const floatingIcons = [
  { Icon: BrainCircuit, left: "7%", top: "12%", size: "h-7 w-7", delay: 0 },
  { Icon: Code2, left: "88%", top: "18%", size: "h-6 w-6", delay: 1.2 },
  { Icon: Database, left: "15%", top: "72%", size: "h-8 w-8", delay: 2.4 },
  { Icon: GitBranch, left: "78%", top: "65%", size: "h-6 w-6", delay: 0.8 },
  { Icon: ShieldCheck, left: "52%", top: "85%", size: "h-7 w-7", delay: 1.8 },
  { Icon: Rocket, left: "92%", top: "48%", size: "h-6 w-6", delay: 3 },
  { Icon: Sparkles, left: "35%", top: "8%", size: "h-5 w-5", delay: 2 },
  { Icon: Workflow, left: "65%", top: "90%", size: "h-6 w-6", delay: 0.5 },
];

export default function AnimatedBackground() {
  return (
    <div
      className="
        pointer-events-none
        fixed
        inset-0
        -z-10
        overflow-hidden
        bg-[var(--background)]
        transition-colors
        duration-300
      "
    >
      {/* Main Gradient */}
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.10),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(139,92,246,0.08),transparent_35%),radial-gradient(circle_at_50%_90%,rgba(6,182,212,0.06),transparent_40%)]
          dark:bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.18),transparent_35%),radial-gradient(circle_at_80%_30%,rgba(124,58,237,0.15),transparent_35%),radial-gradient(circle_at_50%_90%,rgba(0,229,255,0.08),transparent_40%)]
        "
      />

      {/* Left Aurora */}
      <motion.div
        animate={{
          x: [0, 80, -40, 0],
          y: [0, -40, 60, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          -left-32
          top-10
          h-96
          w-96
          rounded-full
          bg-indigo-500/[0.08]
          blur-[120px]
          dark:bg-indigo-600/20
        "
      />

      {/* Right Aurora */}
      <motion.div
        animate={{
          x: [0, -70, 50, 0],
          y: [0, 50, -30, 0],
          scale: [1, 0.9, 1.15, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          -right-32
          top-1/4
          h-96
          w-96
          rounded-full
          bg-purple-500/[0.07]
          blur-[120px]
          dark:bg-purple-600/20
        "
      />

      {/* Bottom Cyan Glow */}
      <motion.div
        animate={{
          x: [0, 60, -60, 0],
          opacity: [0.12, 0.2, 0.1, 0.12],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          bottom-[-10rem]
          left-1/2
          h-96
          w-[32rem]
          -translate-x-1/2
          rounded-full
          bg-cyan-400/[0.08]
          blur-[140px]
          dark:bg-cyan-400/20
        "
      />

      {/* Subtle Grid */}
      <div
        className="
          absolute
          inset-0
          opacity-[0.025]
          dark:opacity-[0.035]
          [background-image:linear-gradient(rgba(15,23,42,0.35)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.35)_1px,transparent_1px)]
          dark:[background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)]
          [background-size:64px_64px]
        "
      />

      {/* Floating AI-Agent Symbols */}
      {floatingIcons.map(({ Icon, left, top, size, delay }, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.04, 0.08, 0.05, 0.07, 0.04],
            y: [0, -12, 6, -8, 0],
            rotate: [0, 3, -2, 4, 0],
          }}
          transition={{
            duration: 14 + index * 2,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute ${size} text-indigo-400/60 dark:text-cyan-300/40 will-change-transform`}
          style={{ left, top }}
        >
          <Icon className="h-full w-full" />
        </motion.div>
      ))}

      {/* Vignette */}
      <div
        className="
          absolute
          inset-0
          bg-[radial-gradient(circle,transparent_30%,rgba(245,247,251,0.45)_100%)]
          dark:bg-[radial-gradient(circle,transparent_30%,#050816_100%)]
        "
      />
    </div>
  );
}