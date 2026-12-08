import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function HeroContent() {
  return (
    <div className="relative z-10 max-w-3xl">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-white/[0.04] px-4 py-2 text-sm text-white/70 backdrop-blur-xl"
      >
        <Sparkles className="h-4 w-4 text-cyan-300" />
        <span>AI-Powered Software Engineering</span>
      </motion.div>

      {/* Heading */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl"
      >
        Build Software with an{" "}
        <span className="bg-gradient-to-r from-cyan-300 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
          Entire AI Engineering Team
        </span>
      </motion.h1>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="mt-7 max-w-2xl text-lg leading-8 text-white/55 sm:text-xl"
      >
        Transform your ideas into production-ready applications using
        intelligent AI agents that collaborate across architecture,
        development, testing, security, and deployment.
      </motion.p>

      {/* Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        className="mt-9 flex flex-col gap-4 sm:flex-row"
      >
        <Link
          to="/dashboard"
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 font-medium text-slate-950 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_35px_rgba(125,249,255,0.25)]"
        >
          Start Building
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>

        <button
          type="button"
          className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-3.5 font-medium text-white/80 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/[0.08]"
        >
          Watch Demo
        </button>
      </motion.div>

      {/* Trust indicators */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/35"
      >
        <span>Architecture</span>
        <span className="h-1 w-1 rounded-full bg-white/20" />
        <span>Development</span>
        <span className="h-1 w-1 rounded-full bg-white/20" />
        <span>Testing</span>
        <span className="h-1 w-1 rounded-full bg-white/20" />
        <span>Deployment</span>
      </motion.div>
    </div>
  );
}