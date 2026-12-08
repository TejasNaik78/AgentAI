import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Code2,
  Database,
  Rocket,
  ShieldCheck,
  Terminal,
  TestTube2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import FloatingOrbs from "../components/effects/FloatingOrbs";
import { fastScrollTo } from "../hooks/useScroll";

const sections = [
  {
    icon: BrainCircuit,
    title: "AI Engineering Team",
    description:
      "Solaraith coordinates specialized AI agents across the software development lifecycle.",
  },
  {
    icon: Code2,
    title: "Application Development",
    description:
      "Generate frontend interfaces, backend services, APIs, authentication, and business logic.",
  },
  {
    icon: Database,
    title: "Database Engineering",
    description:
      "Design schemas, relationships, indexes, and data models for your application.",
  },
  {
    icon: TestTube2,
    title: "Testing & QA",
    description:
      "Generate tests and validate application behavior before deployment.",
  },
  {
    icon: ShieldCheck,
    title: "Security",
    description:
      "Analyze vulnerabilities and apply secure development practices throughout the project.",
  },
  {
    icon: Rocket,
    title: "Deployment",
    description:
      "Prepare production-ready applications, deployment workflows, and infrastructure.",
  },
];

const steps = [
  "Describe your software idea",
  "Solaraith analyzes the requirements",
  "AI agents collaborate on the architecture",
  "Agents build and validate the application",
  "Review, test, and deploy your project",
];

/* =========================================================
   SMOOTH SECTION NAVIGATION
   ========================================================= */

function scrollToSection(id: string) {
  const element = document.getElementById(id);

  if (!element) return;

  const navbarOffset = 110;
  const targetTop =
    element.getBoundingClientRect().top +
    window.scrollY -
    navbarOffset;

  fastScrollTo(targetTop, 300);

  /* Keep URL hash without causing browser's default jump */
  window.history.replaceState(null, "", `#${id}`);
}

export default function Documentation() {
  const [activeSection, setActiveSection] = useState("getting-started");

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );

    const ids = ["getting-started", "agents", "workflow", "architecture"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.unobserve(el);
      });
    };
  }, []);

  return (
    <main className="relative min-h-screen bg-[#050816] text-white overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 z-0">
        <FloatingOrbs />
      </div>

      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="relative z-10 overflow-hidden border-b border-[#1f1a3a]/40 bg-black/20">
        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-32 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              ease: "easeOut",
            }}
            className="max-w-3xl"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.15,
                duration: 0.6,
              }}
              className="
                mb-6
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[#8B5CF6]/30
                bg-[#8B5CF6]/[0.08]
                px-4
                py-2
                text-xs
                font-medium
                uppercase
                tracking-[0.18em]
                text-[#D8B4FE]
                transition-all
                duration-300
                hover:border-[#22D3EE]/40
                hover:text-[#22D3EE]
              "
            >
              <BookOpen className="h-3.5 w-3.5" />
              Documentation
            </motion.div>

            {/* Heading */}
            <h1
              className="
                text-4xl
                font-semibold
                tracking-tight
                text-white
                sm:text-5xl
                lg:text-6xl
              "
            >
              Build with{" "}
              <span
                style={{
                  background: "linear-gradient(95deg, #C084FC 0%, #8B5CF6 50%, #6366F1 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Solaraith.
              </span>
            </h1>

            {/* Description */}
            <p
              className="
                mt-6
                max-w-2xl
                text-base
                leading-7
                text-[#94A3B8]
                sm:text-lg
              "
            >
              Learn how Solaraith transforms software ideas into
              production-ready applications using specialized AI engineering
              agents.
            </p>

            {/* Hero Actions */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/dashboard"
                className="
                  group
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-[#6366F1]
                  via-[#7C3AED]
                  to-[#8B5CF6]
                  px-6
                  py-3.5
                  text-sm
                  font-semibold
                  text-white
                  shadow-[0_0_25px_rgba(99,102,241,0.35)]
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-[0_0_35px_rgba(139,92,246,0.5)]
                  hover:brightness-110
                "
              >
                Open Workspace

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <button
                type="button"
                onClick={() => scrollToSection("getting-started")}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.03]
                  px-6
                  py-3.5
                  text-sm
                  font-medium
                  text-[#F8FAFC]
                  shadow-sm
                  backdrop-blur-md
                  transition-all
                  duration-200
                  hover:-translate-y-1
                  hover:border-[#8B5CF6]/40
                  hover:bg-white/[0.07]
                  hover:text-[#C084FC]
                "
              >
                <Terminal className="h-4 w-4" />
                Getting Started
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================
          MAIN DOCUMENTATION
          ===================================================== */}

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid gap-16 lg:grid-cols-[240px_1fr]">

          {/* =================================================
              SIDEBAR
              ================================================= */}

          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <p
                className="
                  text-xs
                  font-semibold
                  uppercase
                  tracking-[0.18em]
                  text-[#94A3B8]
                "
              >
                On this page
              </p>

              <nav className="mt-5 space-y-3 border-l border-[#8B5CF6]/15 pl-4">
                <SidebarLink
                  label="Getting Started"
                  target="getting-started"
                  active={activeSection === "getting-started"}
                />

                <SidebarLink
                  label="AI Agents"
                  target="agents"
                  active={activeSection === "agents"}
                />

                <SidebarLink
                  label="Workflow"
                  target="workflow"
                  active={activeSection === "workflow"}
                />

                <SidebarLink
                  label="Architecture"
                  target="architecture"
                  active={activeSection === "architecture"}
                />
              </nav>
            </div>
          </aside>

          {/* =================================================
              CONTENT
              ================================================= */}

          <div className="max-w-4xl space-y-24">

            {/* =================================================
                GETTING STARTED
                ================================================= */}

            <motion.section
              id="getting-started"
              className="scroll-mt-28"
              initial={{ opacity: 0, y: 45 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: 0.7,
                ease: "easeOut",
              }}
            >
              <SectionTitle
                number="01"
                title="Getting Started"
                description="Start a new software project with a simple idea."
              />

              <motion.div
                initial={{ opacity: 0, y: 25 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.15,
                }}
                transition={{
                  duration: 0.6,
                  delay: 0.1,
                }}
                className="
                  mt-8
                  rounded-2xl
                  border
                  border-[#8B5CF6]/15
                  bg-[#0C0F22]/70
                  p-6
                  shadow-[0_10px_40px_rgba(139,92,246,0.06)]
                  backdrop-blur-xl
                  transition-all
                  duration-300
                  hover:border-[#8B5CF6]/35
                  hover:shadow-[0_0_30px_rgba(139,92,246,0.18)]
                  hover:bg-[#0C0F22]/85
                "
              >
                <div className="flex items-start gap-4">
                  <div
                    className="
                      flex
                      h-10
                      w-10
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      border-[#8B5CF6]/25
                      bg-[#8B5CF6]/[0.06]
                      text-[#C084FC]
                    "
                  >
                    <Terminal className="h-5 w-5" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Describe your project
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
                      Enter a clear description of the application you want to
                      build. Include the main functionality, target users,
                      required integrations, and technical requirements when
                      available.
                    </p>
                  </div>
                </div>

                <div
                  className="
                    mt-6
                    rounded-xl
                    border
                    border-[#8B5CF6]/20
                    bg-[#03050c]
                    p-5
                    font-mono
                    text-sm
                    leading-relaxed
                    text-cyan-300
                  "
                >
                  Build a <span className="text-[#C084FC]">task management application</span> with <span className="text-[#C084FC]">user authentication</span>, projects, tasks, notifications, and a <span className="text-[#C084FC]">PostgreSQL database</span>.
                </div>
              </motion.div>
            </motion.section>

            {/* =================================================
                AI AGENTS
                ================================================= */}

            <motion.section
              id="agents"
              className="scroll-mt-28"
              initial={{ opacity: 0, y: 45 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: 0.7,
                ease: "easeOut",
              }}
            >
              <SectionTitle
                number="02"
                title="AI Agents"
                description="Specialized agents collaborate instead of relying on a single general-purpose workflow."
              />

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {sections.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.article
                      key={item.title}
                      initial={{
                        opacity: 0,
                        y: 25,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{
                        once: true,
                        amount: 0.15,
                      }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.05,
                      }}
                      whileHover={{
                        y: -4,
                      }}
                      className="
                        group
                        rounded-2xl
                        border
                        border-[#8B5CF6]/15
                        bg-[#0C0F22]/70
                        p-5
                        shadow-[0_10px_40px_rgba(139,92,246,0.06)]
                        backdrop-blur-xl
                        transition-all
                        duration-300
                        hover:border-[#8B5CF6]/35
                        hover:shadow-[0_0_30px_rgba(139,92,246,0.18)]
                        hover:bg-[#0C0F22]/85
                      "
                    >
                      <div
                        className="
                          flex
                          h-10
                          w-10
                          items-center
                          justify-center
                          rounded-xl
                          border
                          border-[#8B5CF6]/25
                          bg-[#8B5CF6]/[0.06]
                          transition-all
                          duration-300
                          group-hover:border-[#22D3EE]/40
                          group-hover:bg-[#22D3EE]/[0.06]
                        "
                      >
                        <Icon
                          className="
                            h-5
                            w-5
                            text-[#C084FC]
                            transition-colors
                            duration-300
                            group-hover:text-[#22D3EE]
                          "
                        />
                      </div>

                      <h3 className="mt-5 text-base font-semibold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
                        {item.description}
                      </p>
                    </motion.article>
                  );
                })}
              </div>
            </motion.section>

            {/* =================================================
                WORKFLOW
                ================================================= */}

            <motion.section
              id="workflow"
              className="scroll-mt-28"
              initial={{ opacity: 0, y: 45 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: 0.7,
                ease: "easeOut",
              }}
            >
              <SectionTitle
                number="03"
                title="Workflow"
                description="The platform coordinates the complete software development lifecycle."
              />

              <div className="mt-8 space-y-3">
                {steps.map((step, index) => (
                  <motion.div
                    key={step}
                    initial={{
                      opacity: 0,
                      x: -20,
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{
                      once: true,
                      amount: 0.15,
                    }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.07,
                    }}
                    className="
                      flex
                      items-center
                      gap-4
                      rounded-xl
                      border
                      border-[#8B5CF6]/10
                      bg-[#0C0F22]/60
                      p-4
                      transition-all
                      duration-300
                      hover:border-[#8B5CF6]/25
                      hover:shadow-[0_0_20px_rgba(139,92,246,0.08)]
                    "
                  >
                    <span
                      className="
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        bg-gradient-to-br
                        from-[#8B5CF6]/20
                        to-[#22D3EE]/20
                        text-xs
                        font-semibold
                        text-[#C084FC]
                        border
                        border-[#8B5CF6]/30
                      "
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="text-sm text-[#94A3B8] hover:text-white transition-colors duration-200">
                      {step}
                    </span>
                  </motion.div>
                ))}
              </div>
            </motion.section>

            {/* =================================================
                ARCHITECTURE
                ================================================= */}

            <motion.section
              id="architecture"
              className="scroll-mt-28"
              initial={{ opacity: 0, y: 45 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: 0.7,
                ease: "easeOut",
              }}
            >
              <SectionTitle
                number="04"
                title="Architecture"
                description="A modular AI-driven architecture keeps each engineering responsibility isolated and coordinated."
              />

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.98,
                  y: 20,
                }}
                whileInView={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.15,
                }}
                transition={{
                  duration: 0.6,
                  delay: 0.1,
                }}
                className="
                  mt-8
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[#8B5CF6]/15
                  bg-[#0C0F22]/70
                  shadow-[0_10px_40px_rgba(139,92,246,0.06)]
                  transition-all
                  duration-300
                  hover:border-[#8B5CF6]/30
                  hover:shadow-[0_0_35px_rgba(139,92,246,0.12)]
                "
              >
                <div className="border-b border-[#8B5CF6]/15 bg-[#03050c]/40 px-5 py-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-red-400/70" />
                    <span className="h-2 w-2 rounded-full bg-yellow-400/70" />
                    <span className="h-2 w-2 rounded-full bg-green-400/70" />
                  </div>
                </div>

                <div className="space-y-3 p-6 font-mono text-sm">
                  <ArchitectureRow
                    label="User Idea"
                    value="Project Requirements"
                  />

                  <ArchitectureRow
                    label="Orchestrator"
                    value="Agent Coordination"
                  />

                  <ArchitectureRow
                    label="AI Agents"
                    value="Design → Build → Test → Secure"
                  />

                  <ArchitectureRow
                    label="Validation"
                    value="Quality & Production Checks"
                  />

                  <ArchitectureRow
                    label="Output"
                    value="Production-Ready Application"
                  />
                </div>
              </motion.div>
            </motion.section>

            {/* =================================================
                CTA
                ================================================= */}

            <motion.section
              initial={{
                opacity: 0,
                y: 30,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{
                once: true,
                amount: 0.15,
              }}
              transition={{
                duration: 0.7,
              }}
            >
              <div
                className="
                  relative
                  overflow-hidden
                  rounded-2xl
                  border
                  border-[#8B5CF6]/25
                  bg-gradient-to-br
                  from-[#8B5CF6]/[0.1]
                  via-[#A855F7]/[0.05]
                  to-[#22D3EE]/[0.08]
                  p-8
                  sm:p-10
                  transition-all
                  duration-300
                  hover:shadow-[0_0_35px_rgba(139,92,246,0.1)]
                "
              >
                <div className="relative z-10">
                  <h2 className="text-2xl font-semibold text-white">
                    Ready to build?
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-[#94A3B8]">
                    Open the Solaraith workspace and turn your next software
                    idea into a structured engineering project.
                  </p>

                  <Link
                    to="/dashboard"
                    className="
                      group
                      mt-6
                      inline-flex
                      items-center
                      gap-2
                      rounded-xl
                      bg-gradient-to-r
                      from-[#6366F1]
                      via-[#7C3AED]
                      to-[#8B5CF6]
                      px-5
                      py-3
                      text-sm
                      font-semibold
                      text-white
                      shadow-[0_0_25px_rgba(99,102,241,0.35)]
                      transition-all
                      duration-300
                      hover:-translate-y-0.5
                      hover:shadow-[0_0_35px_rgba(139,92,246,0.5)]
                      hover:brightness-110
                    "
                  >
                    Open Workspace

                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </motion.section>
          </div>
        </div>
      </section>
    </main>
  );
}

/* =========================================================
   SIDEBAR LINK
   ========================================================= */

function SidebarLink({
  label,
  target,
  active,
}: {
  label: string;
  target: string;
  active: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => scrollToSection(target)}
      className={`
        block
        w-full
        text-left
        text-sm
        transition-all
        duration-300
        hover:translate-x-1
        ${
          active
            ? "text-[#C084FC] font-semibold drop-shadow-[0_0_8px_rgba(192,132,252,0.5)] border-l-2 border-[#8B5CF6] pl-[14px] -ml-[16px]"
            : "text-[#94A3B8] hover:text-white"
        }
      `}
    >
      {label}
    </button>
  );
}

/* =========================================================
   SECTION TITLE
   ========================================================= */

function SectionTitle({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.2,
      }}
      transition={{
        duration: 0.55,
        ease: "easeOut",
      }}
    >
      <div
        className="
          text-xs
          font-mono
          font-bold
          uppercase
          tracking-[0.25em]
          text-[#C084FC]
        "
      >
        {number}
      </div>

      <h2
        className="
          mt-3
          text-3xl
          font-semibold
          tracking-tight
          text-white
        "
      >
        {title}
      </h2>

      <p
        className="
          mt-3.5
          max-w-2xl
          text-sm
          leading-6
          text-[#94A3B8]
          sm:text-base
          sm:leading-7
        "
      >
        {description}
      </p>
    </motion.div>
  );
}

/* =========================================================
   ARCHITECTURE ROW
   ========================================================= */

function ArchitectureRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <motion.div
      whileHover={{
        x: 4,
      }}
      transition={{
        duration: 0.2,
      }}
      className="
        group
        flex
        flex-col
        gap-1
        rounded-lg
        border
        border-[#8B5CF6]/10
        bg-[#03050c]/30
        px-4
        py-3
        sm:flex-row
        sm:items-center
        sm:justify-between
        transition-all
        duration-300
        hover:bg-[#8B5CF6]/10
        hover:border-[#8B5CF6]/30
      "
    >
      <span className="text-[#C084FC] transition-colors duration-200">
        {label}
      </span>

      <span className="text-[#94A3B8] group-hover:text-white transition-colors duration-200">
        {value}
      </span>
    </motion.div>
  );
}