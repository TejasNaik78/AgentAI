import { motion, type Variants } from "framer-motion";

import {
  BrainCircuit,
  CheckCircle2,
  Code2,
  Database,
  FileCode2,
  GitBranch,
  Rocket,
  ShieldCheck,
  Workflow as WorkflowIcon,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Describe Your Idea",
    description:
      "Tell Solaraith what you want to build using natural language. No technical specification is required.",
    icon: BrainCircuit,
    label: "Requirements",
    color: "from-indigo-400 to-blue-400",
  },
  {
    number: "02",
    title: "Requirement Analysis",
    description:
      "The Requirement Analysis Agent understands your idea, identifies ambiguities, and creates a structured SRS.",
    icon: FileCode2,
    label: "Analyzing",
    color: "from-blue-400 to-cyan-300",
  },
  {
    number: "03",
    title: "Architecture Planning",
    description:
      "The Solution Architect creates the system architecture, modules, APIs, components, and technical blueprint.",
    icon: WorkflowIcon,
    label: "Architecting",
    color: "from-purple-400 to-indigo-400",
  },
  {
    number: "04",
    title: "Technology Selection",
    description:
      "AI recommends the most suitable frontend, backend, database, authentication, cloud, and DevOps technologies.",
    icon: GitBranch,
    label: "Selecting",
    color: "from-violet-400 to-purple-400",
  },
  {
    number: "05",
    title: "Database Design",
    description:
      "The Database Agent creates schemas, relationships, constraints, indexes, and production-ready data models.",
    icon: Database,
    label: "Designing",
    color: "from-cyan-300 to-blue-400",
  },
  {
    number: "06",
    title: "Application Development",
    description:
      "Specialized frontend and backend agents collaborate to generate the application and connect all required services.",
    icon: Code2,
    label: "Generating",
    color: "from-blue-400 to-indigo-400",
  },
  {
    number: "07",
    title: "Testing & Security",
    description:
      "QA and Security agents inspect the generated application, create tests, detect vulnerabilities, and improve reliability.",
    icon: ShieldCheck,
    label: "Validating",
    color: "from-emerald-300 to-cyan-300",
  },
  {
    number: "08",
    title: "Deploy & Deliver",
    description:
      "DevOps and Deployment agents prepare containers, CI/CD pipelines, monitoring, and production deployment.",
    icon: Rocket,
    label: "Deploying",
    color: "from-fuchsia-300 to-purple-400",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
    },
  },
};

export default function Workflow() {
  return (
    <section
      id="workflow"
      className="
        relative
        scroll-mt-24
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
          bg-indigo-500/[0.06]
          blur-[140px]
        "
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-20 max-w-3xl text-center"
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
              bg-cyan-400/[0.07]
              px-3
              py-1.5
              text-xs
              font-medium
              uppercase
              tracking-[0.18em]
              text-cyan-500
              
            "
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(0,229,255,0.8)]" />
            Autonomous Workflow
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
            From idea to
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
              production software.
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
            Solaraith coordinates specialized AI agents through every stage of
            the software development lifecycle.
          </p>
        </motion.div>

        {/* Workflow */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          className="relative"
        >
          {/* Central Timeline */}
          <div
            className="
              pointer-events-none
              absolute
              left-5
              top-6
              hidden
              h-[calc(100%-48px)]
              w-px
              bg-gradient-to-b
              from-indigo-400/0
              via-indigo-400/30
              to-cyan-400/0
              lg:left-1/2
              lg:block
              lg:-translate-x-1/2
            "
          />

          <div className="space-y-6 lg:space-y-10">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;

              return (
                <motion.div
                  key={step.number}
                  variants={itemVariants}
                  className="relative grid items-center lg:grid-cols-2 lg:gap-16"
                >
                  {/* Desktop Left Side */}
                  <div
                    className={`${
                      isEven ? "lg:text-right" : "lg:order-2"
                    }`}
                  >
                    <motion.article
                      whileHover={{
                        y: -5,
                        transition: {
                          duration: 0.25,
                        },
                      }}
                      className="
                        group
                        relative
                        overflow-hidden
                        rounded-2xl
                        border
                        border-[var(--border)]
                        bg-[var(--surface)]
                        p-6
                        text-left
                        shadow-[0_10px_45px_var(--shadow)]
                        backdrop-blur-xl
                        transition-all
                        duration-300
                        hover:border-[var(--border-strong)]
                        hover:bg-[var(--surface-hover)]
                        lg:p-7
                      "
                    >
                      {/* Glow */}
                      <div
                        className={`
                          pointer-events-none
                          absolute
                          -right-20
                          -top-20
                          h-40
                          w-40
                          rounded-full
                          bg-gradient-to-br
                          ${step.color}
                          opacity-0
                          blur-3xl
                          transition-opacity
                          duration-500
                          group-hover:opacity-15
                        `}
                      />

                      <div className="relative z-10">
                        <div className="flex items-start justify-between">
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

                          <span
                            className="
                              font-mono
                              text-xs
                              text-[var(--subtle-foreground)]
                            "
                          >
                            {step.number}
                          </span>
                        </div>

                        <div className="mt-6">
                          <div className="mb-2 flex items-center gap-2">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

                            <span
                              className="
                                text-[10px]
                                font-medium
                                uppercase
                                tracking-[0.16em]
                                text-[var(--subtle-foreground)]
                              "
                            >
                              {step.label}
                            </span>
                          </div>

                          <h3
                            className="
                              text-xl
                              font-semibold
                              text-[var(--foreground)]
                            "
                          >
                            {step.title}
                          </h3>

                          <p
                            className="
                              mt-3
                              text-sm
                              leading-6
                              text-[var(--muted-foreground)]
                            "
                          >
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  </div>

                  {/* Timeline Node */}
                  <div
                    className="
                      pointer-events-none
                      absolute
                      left-5
                      top-1/2
                      hidden
                      -translate-x-1/2
                      -translate-y-1/2
                      lg:left-1/2
                      lg:flex
                    "
                  >
                    <div className="relative flex h-4 w-4 items-center justify-center">
                      <span className="absolute h-8 w-8 animate-ping rounded-full bg-indigo-400/10" />

                      <span className="relative h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_18px_rgba(0,229,255,0.8)]" />
                    </div>
                  </div>

                  {/* Desktop Right Side */}
                  <div
                    className={`hidden lg:block ${
                      isEven ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div
                      className={`flex ${
                        isEven ? "justify-start" : "justify-end"
                      }`}
                    >
                      <div className="max-w-xs">
                        <div
                          className="
                            mb-3
                            flex
                            items-center
                            gap-2
                            text-xs
                            text-[var(--subtle-foreground)]
                          "
                        >
                          <span className="h-px w-8 bg-[var(--border-strong)]" />
                          SOLARAITH
                        </div>

                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500/70 " />

                          <span
                            className="
                              text-sm
                              text-[var(--muted-foreground)]
                            "
                          >
                            Agent coordination active
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="mt-16 flex justify-center"
        >
          <div
            className="
              inline-flex
              items-center
              gap-3
              rounded-full
              border
              border-[var(--border)]
              bg-[var(--surface)]
              px-5
              py-3
              shadow-[0_8px_30px_var(--shadow)]
              backdrop-blur-xl
            "
          >
            <div className="flex -space-x-1">
              <span className="h-6 w-6 rounded-full border border-[var(--background)] bg-indigo-500" />
              <span className="h-6 w-6 rounded-full border border-[var(--background)] bg-purple-500" />
              <span className="h-6 w-6 rounded-full border border-[var(--background)] bg-cyan-400" />
              <span className="h-6 w-6 rounded-full border border-[var(--background)] bg-emerald-400" />
            </div>

            <span
              className="
                text-xs
                text-[var(--muted-foreground)]
              "
            >
              Multiple AI agents. One coordinated engineering workflow.
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}