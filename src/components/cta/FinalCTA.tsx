import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function FinalCTA() {
  return (
    <section
      className="
        relative
        overflow-hidden
        bg-[var(--background)]
        py-28
        sm:py-36
      "
    >
      {/* Ambient Lighting */}
      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[500px]
          w-[500px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-indigo-500/[0.08]
          blur-[140px]
        "
      />

      <div className="relative mx-auto max-w-5xl px-6 lg:px-8">
        <motion.div
          initial={{
            opacity: 0,
            y: 30,
            scale: 0.98,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          viewport={{
            once: true,
            amount: 0.2,
          }}
          transition={{
            duration: 0.8,
          }}
          className="
            relative
            overflow-hidden
            rounded-[2rem]
            border
            border-[var(--border)]
            bg-[var(--surface)]
            px-6
            py-16
            text-center
            shadow-[0_30px_100px_var(--shadow)]
            backdrop-blur-2xl
            sm:px-12
            sm:py-20
          "
        >
          {/* Grid */}
          <div
            className="
              pointer-events-none
              absolute
              inset-0
              opacity-[0.04]
              [background-image:linear-gradient(rgba(99,102,241,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.8)_1px,transparent_1px)]
              [background-size:40px_40px]
            "
          />

          {/* Glow */}
          <div
            className="
              pointer-events-none
              absolute
              left-1/2
              top-0
              h-40
              w-96
              -translate-x-1/2
              rounded-full
              bg-cyan-400/[0.08]
              blur-3xl
            "
          />

          <div className="relative z-10">
            {/* AI Icon */}
            <motion.div
              animate={{
                y: [0, -5, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="
                mx-auto
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                border
                border-cyan-400/20
                bg-cyan-400/[0.07]
              "
            >
              <BrainCircuit className="h-6 w-6 text-cyan-500 dark:text-cyan-300" />
            </motion.div>

            {/* Label */}
            <div
              className="
                mt-7
                inline-flex
                items-center
                gap-2
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-indigo-500
                dark:text-indigo-300
              "
            >
              <Sparkles className="h-3.5 w-3.5" />
              Your AI Engineering Team
            </div>

            {/* Heading */}
            <h2
              className="
                mx-auto
                mt-5
                max-w-3xl
                text-3xl
                font-semibold
                tracking-tight
                text-[var(--foreground)]
                sm:text-4xl
                lg:text-5xl
              "
            >
              Your next software project
              <br />

              <span
                className="
                  bg-gradient-to-r
                  from-indigo-500
                  via-purple-500
                  to-cyan-400
                  bg-clip-text
                  text-transparent
                "
              >
                starts with an idea.
              </span>
            </h2>

            {/* Description */}
            <p
              className="
                mx-auto
                mt-5
                max-w-2xl
                text-base
                leading-7
                text-[var(--muted-foreground)]
                sm:text-lg
              "
            >
              Describe what you want to build and let Solaraith coordinate an
              entire AI engineering team around your idea.
            </p>

            {/* CTA */}
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              {/* Start Building */}
              <Link
                to="/dashboard/new"
                className="
                  group
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-indigo-500
                  via-purple-500
                  to-blue-500
                  px-7
                  py-3.5
                  text-sm
                  font-semibold
                  text-white
                  shadow-[0_0_35px_rgba(99,102,241,0.2)]
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-[0_0_50px_rgba(99,102,241,0.4)]
                "
              >
                Launch Solaraith

                <ArrowRight
                  className="
                    h-4
                    w-4
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>

              {/* Explore the Platform */}
              <Link
                to="/features"
                className="
                  inline-flex
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border)]
                  bg-[var(--surface-hover)]
                  px-7
                  py-3.5
                  text-sm
                  font-medium
                  text-[var(--foreground-secondary)]
                  backdrop-blur-xl
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:border-[var(--border-strong)]
                  hover:bg-[var(--surface)]
                  hover:text-[var(--foreground)]
                "
              >
                Explore the Platform
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}