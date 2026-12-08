import { motion, type Variants } from "framer-motion";
import {
  BrainCircuit,
  Code2,
  Database,
  FileText,
  GitPullRequest,
  LockKeyhole,
  Rocket,
  ShieldCheck,
  Sparkles,
  TestTube2,
} from "lucide-react";

const features = [
  {
    title: "AI Architecture",
    description:
      "Turn requirements into scalable system architecture, modules, APIs, and technical blueprints.",
    icon: BrainCircuit,
    className: "lg:col-span-2",
    gradient: "from-indigo-500/20 via-purple-500/10 to-transparent",
  },
  {
    title: "Backend Generation",
    description:
      "Generate production-ready REST APIs, authentication, validation, and business logic.",
    icon: Code2,
    className: "",
    gradient: "from-purple-500/20 via-indigo-500/10 to-transparent",
  },
  {
    title: "Database Intelligence",
    description:
      "Automatically design PostgreSQL schemas, relationships, indexes, and constraints.",
    icon: Database,
    className: "",
    gradient: "from-cyan-500/20 via-blue-500/10 to-transparent",
  },
  {
    title: "Multi-Agent Collaboration",
    description:
      "Specialized AI agents communicate through a coordinated workflow instead of working as isolated chatbots.",
    icon: Sparkles,
    className: "lg:col-span-2",
    gradient: "from-cyan-500/20 via-purple-500/10 to-transparent",
  },
  {
    title: "Automated Testing",
    description:
      "Generate unit, integration, API, and UI tests to validate the generated application.",
    icon: TestTube2,
    className: "",
    gradient: "from-emerald-500/20 via-cyan-500/10 to-transparent",
  },
  {
    title: "Security Analysis",
    description:
      "Identify vulnerabilities and apply secure authentication and OWASP-aligned practices.",
    icon: ShieldCheck,
    className: "",
    gradient: "from-orange-500/20 via-red-500/10 to-transparent",
  },
  {
    title: "Code Review",
    description:
      "Analyze generated code for bugs, maintainability issues, performance problems, and optimization opportunities.",
    icon: GitPullRequest,
    className: "lg:col-span-2",
    gradient: "from-violet-500/20 via-purple-500/10 to-transparent",
  },
  {
    title: "Documentation",
    description:
      "Generate README files, API documentation, setup instructions, and deployment guides.",
    icon: FileText,
    className: "",
    gradient: "from-sky-500/20 via-indigo-500/10 to-transparent",
  },
  {
    title: "Production Deployment",
    description:
      "Prepare Docker containers, CI/CD pipelines, cloud configuration, monitoring, and deployment workflows.",
    icon: Rocket,
    className: "",
    gradient: "from-fuchsia-500/20 via-purple-500/10 to-transparent",
  },
  {
    title: "Security Hardening",
    description:
      "Perform final production-readiness checks across authentication, APIs, configuration, and application security.",
    icon: LockKeyhole,
    className: "lg:col-span-2",
    gradient: "from-cyan-500/20 via-emerald-500/10 to-transparent",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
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

export default function Features() {
  return (
    <section
      id="features"
      className="
        relative
        scroll-mt-24
        overflow-hidden
        bg-[var(--background)]
        py-28
        sm:py-36
      "
    >
      {/* Ambient Background */}
      <div
        className="
          pointer-events-none
          absolute
          left-1/4
          top-1/3
          h-[500px]
          w-[500px]
          rounded-full
          bg-indigo-500/[0.05]
          blur-[140px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          bottom-1/4
          right-1/4
          h-[450px]
          w-[450px]
          rounded-full
          bg-cyan-500/[0.04]
          blur-[130px]
        "
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          {/* Badge */}
          <div
            className="
              mb-5
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-indigo-400/20
              bg-indigo-400/[0.07]
              px-3
              py-1.5
              text-xs
              font-medium
              uppercase
              tracking-[0.18em]
              text-indigo-500
              dark:text-indigo-300
            "
          >
            <Sparkles className="h-3 w-3" />
            One Platform. Entire Engineering Team.
          </div>

          {/* Heading */}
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
            Everything required to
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
              ship real software.
            </span>
          </h2>

          {/* Description */}
          <p
            className="
              mt-5
              text-base
              leading-7
              text-[var(--muted-foreground)]
              sm:text-lg
            "
          >
            From the first requirement to production deployment, Solaraith
            coordinates specialized AI agents across the complete engineering
            lifecycle.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.08 }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.title}
                variants={cardVariants}
                whileHover={{
                  y: -7,
                  transition: {
                    duration: 0.25,
                  },
                }}
                className={`
                  group
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[var(--border)]
                  bg-[var(--surface)]
                  p-5
                  shadow-[0_10px_45px_var(--shadow)]
                  backdrop-blur-xl
                  transition-all
                  duration-300
                  hover:border-[var(--border-strong)]
                  hover:bg-[var(--surface-hover)]
                  sm:p-6
                  ${feature.className}
                `}
              >
                {/* Card Gradient */}
                <div
                  className={`
                    pointer-events-none
                    absolute
                    inset-0
                    bg-gradient-to-br
                    ${feature.gradient}
                    opacity-50
                    transition-opacity
                    duration-500
                    group-hover:opacity-100
                  `}
                />

                {/* Glow */}
                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-16
                    -top-16
                    h-40
                    w-40
                    rounded-full
                    bg-cyan-400/[0.08]
                    opacity-0
                    blur-3xl
                    transition-opacity
                    duration-500
                    group-hover:opacity-100
                  "
                />

                {/* Top Line */}
                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-x-0
                    top-0
                    h-px
                    bg-gradient-to-r
                    from-transparent
                    via-indigo-400/30
                    to-transparent
                    opacity-0
                    transition-opacity
                    duration-300
                    group-hover:opacity-100
                  "
                />

                <div className="relative z-10">
                  {/* Icon */}
                  <div className="flex items-center justify-between">
                    <div
                      className="
                        flex
                        h-12
                        w-12
                        items-center
                        justify-center
                        rounded-2xl
                        border
                        border-[var(--border)]
                        bg-[var(--surface-hover)]
                        shadow-[0_8px_30px_var(--shadow)]
                      "
                    >
                      <Icon
                        className="
                          h-5
                          w-5
                          text-[var(--foreground-secondary)]
                          transition-all
                          duration-300
                          group-hover:scale-110
                          group-hover:text-cyan-500
                        "
                      />
                    </div>

                    <span
                      className="
                        font-mono
                        text-[10px]
                        tracking-widest
                        text-[var(--subtle-foreground)]
                      "
                    >
                      AI
                    </span>
                  </div>

                  {/* Content */}
                  <div className="mt-8">
                    <h3
                      className="
                        text-lg
                        font-semibold
                        text-[var(--foreground)]
                        sm:text-xl
                      "
                    >
                      {feature.title}
                    </h3>

                    <p
                      className="
                        mt-3
                        max-w-xl
                        text-sm
                        leading-6
                        text-[var(--muted-foreground)]
                      "
                    >
                      {feature.description}
                    </p>
                  </div>

                  {/* Bottom Indicator */}
                  <div className="mt-8 flex items-center gap-2">
                    <span
                      className="
                        h-1
                        w-8
                        rounded-full
                        bg-indigo-400/60
                        transition-all
                        duration-500
                        group-hover:w-12
                        group-hover:bg-cyan-400/70
                      "
                    />

                    <span className="h-1 w-4 rounded-full bg-purple-400/40" />

                    <span className="h-1 w-2 rounded-full bg-cyan-400/30" />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}