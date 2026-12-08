import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Code2,
  Rocket,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const values = [
  {
    icon: BrainCircuit,
    title: "AI-Native Engineering",
    description:
      "Solaraith uses specialized AI agents to handle different engineering responsibilities across the software lifecycle.",
  },
  {
    icon: Users,
    title: "Multi-Agent Collaboration",
    description:
      "Agents work as a coordinated engineering team rather than operating as isolated assistants.",
  },
  {
    icon: Code2,
    title: "Production-Focused",
    description:
      "The platform is designed around real software engineering workflows, from architecture and development to testing and review.",
  },
  {
    icon: Rocket,
    title: "Idea to Deployment",
    description:
      "Transform a natural-language software idea into a structured development workflow and production-ready application.",
  },
];

export default function About() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border)]">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-indigo-500/[0.08] blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-32 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl"
          >
            {/* Badge */}
            <div
              className="
                mb-6
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-indigo-400/20
                bg-indigo-400/[0.07]
                px-4
                py-2
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-indigo-500
                dark:text-indigo-300
              "
            >
              <Sparkles className="h-3.5 w-3.5" />
              About Solaraith
            </div>

            {/* Heading */}
            <h1
              className="
                text-4xl
                font-semibold
                tracking-tight
                text-[var(--foreground)]
                sm:text-5xl
                lg:text-7xl
              "
            >
              Software engineering,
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
                reimagined with AI.
              </span>
            </h1>

            {/* Description */}
            <p
              className="
                mt-7
                max-w-3xl
                text-base
                leading-8
                text-[var(--muted-foreground)]
                sm:text-lg
              "
            >
              Solaraith is an AI software engineering platform designed to
              coordinate specialized agents across the complete development
              lifecycle—from requirements and architecture to coding, testing,
              security, and deployment.
            </p>

            {/* CTA */}
            <div className="mt-9">
              <Link
                to="/dashboard"
                className="
                  group
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-indigo-500
                  via-purple-500
                  to-blue-500
                  px-6
                  py-3.5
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
                Start Building

                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="relative py-28">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="
              rounded-3xl
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-8
              shadow-[0_20px_70px_var(--shadow)]
              backdrop-blur-xl
              sm:p-12
            "
          >
            <p
              className="
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-cyan-500
              "
            >
              Our Mission
            </p>

            <h2
              className="
                mt-5
                text-3xl
                font-semibold
                tracking-tight
                text-[var(--foreground)]
                sm:text-4xl
              "
            >
              Make software development
              <br />

              <span className="text-[var(--muted-foreground)]">
                dramatically more intelligent.
              </span>
            </h2>

            <p
              className="
                mt-6
                max-w-3xl
                text-base
                leading-8
                text-[var(--muted-foreground)]
              "
            >
              Modern software development involves dozens of interconnected
              engineering activities. Solaraith brings these activities
              together through specialized AI agents that can reason,
              generate, validate, review, and coordinate their work.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values */}
      <section className="relative overflow-hidden py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <p
              className="
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-indigo-500
                dark:text-indigo-300
              "
            >
              What We Build Around
            </p>

            <h2
              className="
                mt-4
                text-3xl
                font-semibold
                tracking-tight
                text-[var(--foreground)]
                sm:text-4xl
              "
            >
              An engineering platform,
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
                not another chatbot.
              </span>
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <motion.article
                  key={value.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.08,
                  }}
                  whileHover={{ y: -6 }}
                  className="
                    group
                    rounded-2xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface)]
                    p-6
                    shadow-[0_10px_45px_var(--shadow)]
                    backdrop-blur-xl
                    transition-all
                    duration-300
                    hover:border-[var(--border-strong)]
                    hover:bg-[var(--surface-hover)]
                  "
                >
                  {/* Icon */}
                  <div
                    className="
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-[var(--border)]
                      bg-[var(--surface-hover)]
                    "
                  >
                    <Icon
                      className="
                        h-5
                        w-5
                        text-[var(--foreground-secondary)]
                        transition-colors
                        duration-300
                        group-hover:text-cyan-500
                      "
                    />
                  </div>

                  {/* Title */}
                  <h3
                    className="
                      mt-6
                      text-lg
                      font-semibold
                      text-[var(--foreground)]
                    "
                  >
                    {value.title}
                  </h3>

                  {/* Description */}
                  <p
                    className="
                      mt-3
                      text-sm
                      leading-6
                      text-[var(--muted-foreground)]
                    "
                  >
                    {value.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-28">
        <div className="mx-auto max-w-4xl px-6 text-center lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2
              className="
                text-3xl
                font-semibold
                tracking-tight
                text-[var(--foreground)]
                sm:text-4xl
              "
            >
              Build the future with{" "}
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
                AI.
              </span>
            </h2>

            <p
              className="
                mx-auto
                mt-5
                max-w-2xl
                text-[var(--muted-foreground)]
              "
            >
              Turn your next software idea into an engineering workflow with
              an entire AI team behind it.
            </p>

            <Link
              to="/dashboard"
              className="
                mt-8
                inline-flex
                items-center
                gap-2
                rounded-xl
                bg-indigo-500
                px-6
                py-3.5
                text-sm
                font-semibold
                text-white
                shadow-[0_10px_30px_rgba(99,102,241,0.2)]
                transition-all
                duration-300
                hover:-translate-y-1
                hover:bg-indigo-600
              "
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}