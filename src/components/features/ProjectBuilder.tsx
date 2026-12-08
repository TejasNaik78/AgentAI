import { motion } from "framer-motion";

import {
  ArrowRight,
  BrainCircuit,
  Code2,
  Database,
  Rocket,
  Sparkles,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

const suggestions = [
  "Build a SaaS task management platform",
  "Create an AI-powered learning platform",
  "Build an e-commerce application",
];

export default function ProjectBuilder() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");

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
      {/* Background Glow */}
      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-1/2
          h-[600px]
          w-[600px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-indigo-500/[0.07]
          blur-[150px]
        "
      />

      <div className="relative mx-auto max-w-5xl px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div
            className="
              mb-5
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-cyan-400/20
              bg-cyan-400/[0.06]
              px-3
              py-1.5
              text-xs
              font-medium
              uppercase
              tracking-[0.18em]
              text-cyan-500
              dark:text-cyan-300
            "
          >
            <Sparkles className="h-3 w-3" />
            Start Building
          </div>

          <h2
            className="
              text-3xl
              font-semibold
              tracking-tight
              text-[var(--foreground)]
              sm:text-4xl
              lg:text-5xl
            "
          >
            Describe your idea.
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
              Let AI build the rest.
            </span>
          </h2>

          <p
            className="
              mt-5
              text-base
              leading-7
              text-[var(--muted-foreground)]
              sm:text-lg
            "
          >
            Give Solaraith a natural-language description of your application
            and let the engineering agents transform it into a production
            workflow.
          </p>
        </motion.div>

        {/* Builder */}
        <motion.div
          initial={{
            opacity: 0,
            y: 35,
            scale: 0.98,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          viewport={{
            once: true,
            amount: 0.15,
          }}
          transition={{
            duration: 0.8,
            delay: 0.1,
          }}
          className="
            relative
            mt-12
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border)]
            bg-[var(--surface)]
            p-4
            shadow-[0_30px_100px_var(--shadow)]
            backdrop-blur-2xl
            sm:p-6
          "
        >
          {/* Window Header */}
          <div
            className="
              mb-5
              flex
              items-center
              justify-between
              border-b
              border-[var(--border)]
              pb-4
            "
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>

            <div
              className="
                flex
                items-center
                gap-2
                text-xs
                text-[var(--subtle-foreground)]
              "
            >
              <BrainCircuit className="h-3.5 w-3.5" />
              AI Project Generator
            </div>
          </div>

          {/* Prompt Area */}
          <div
            className="
              rounded-2xl
              border
              border-[var(--border)]
              bg-[var(--surface-hover)]
              p-5
              sm:p-6
            "
          >
            <label
              className="
                mb-3
                block
                text-xs
                font-medium
                uppercase
                tracking-[0.15em]
                text-[var(--subtle-foreground)]
              "
            >
              Project Description
            </label>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the application you want to build..."
              rows={5}
              className="
                w-full
                resize-none
                bg-transparent
                text-base
                leading-7
                text-[var(--foreground)]
                outline-none
                placeholder:text-[var(--subtle-foreground)]
              "
            />

            {/* Suggestions */}
            <div className="mt-5 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setPrompt(suggestion)}
                  className="
                    rounded-full
                    border
                    border-[var(--border)]
                    bg-[var(--surface)]
                    px-3
                    py-1.5
                    text-xs
                    text-[var(--muted-foreground)]
                    transition-all
                    duration-200
                    hover:border-[var(--border-strong)]
                    hover:bg-[var(--surface-hover)]
                    hover:text-[var(--foreground-secondary)]
                  "
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {/* Generate */}
            <div
              className="
                mt-6
                flex
                flex-col
                gap-4
                border-t
                border-[var(--border)]
                pt-5
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div
                className="
                  flex
                  flex-wrap
                  items-center
                  gap-4
                  text-xs
                  text-[var(--subtle-foreground)]
                "
              >
                <span className="flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5" />
                  Full-stack
                </span>

                <span className="flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5" />
                  Database
                </span>

                <span className="flex items-center gap-1.5">
                  <Rocket className="h-3.5 w-3.5" />
                  Deployment
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/dashboard/new")}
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
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-white
                  shadow-[0_0_35px_rgba(99,102,241,0.2)]
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-[0_0_45px_rgba(99,102,241,0.4)]
                "
              >
                Generate Project

                <ArrowRight
                  className="
                    h-4
                    w-4
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                />
              </button>
            </div>
          </div>

          {/* Agent Pipeline */}
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {/* Step 01 */}
            <div
              className="
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-4
              "
            >
              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.15em]
                  text-[var(--subtle-foreground)]
                "
              >
                Step 01
              </p>

              <p
                className="
                  mt-2
                  text-sm
                  font-medium
                  text-[var(--foreground-secondary)]
                "
              >
                Understand
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--subtle-foreground)]
                "
              >
                Requirements analyzed
              </p>
            </div>

            {/* Step 02 */}
            <div
              className="
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-4
              "
            >
              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.15em]
                  text-[var(--subtle-foreground)]
                "
              >
                Step 02
              </p>

              <p
                className="
                  mt-2
                  text-sm
                  font-medium
                  text-[var(--foreground-secondary)]
                "
              >
                Engineer
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--subtle-foreground)]
                "
              >
                Specialized agents collaborate
              </p>
            </div>

            {/* Step 03 */}
            <div
              className="
                rounded-2xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-4
              "
            >
              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.15em]
                  text-[var(--subtle-foreground)]
                "
              >
                Step 03
              </p>

              <p
                className="
                  mt-2
                  text-sm
                  font-medium
                  text-[var(--foreground-secondary)]
                "
              >
                Ship
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--subtle-foreground)]
                "
              >
                Production-ready application
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}