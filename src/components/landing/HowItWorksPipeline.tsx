import { useState, useRef, useEffect } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";
import {
  BrainCircuit,
  Network,
  Code2,
  Database,
  TestTube2,
  ShieldCheck,
  Rocket,
  ArrowDown,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

export interface PipelineStep {
  step: string;
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
  tag: string;
  position: "left" | "right" | "center";
}

export const pipelineSteps: PipelineStep[] = [
  {
    step: "01",
    title: "Describe Requirements",
    description: "Natural language is parsed into structured technical requirements by the AI.",
    image: "/images/pipeline-requirements.jpg",
    icon: BrainCircuit,
    tag: "SPECIFICATION",
    position: "left",
  },
  {
    step: "02",
    title: "AI Architecture",
    description: "System architecture, service maps, and component boundaries are designed.",
    image: "/images/pipeline-architecture.jpg",
    icon: Network,
    tag: "SYSTEM DESIGN",
    position: "right",
  },
  {
    step: "03",
    title: "Generate Backend",
    description: "REST APIs, business logic, and authentication are generated automatically.",
    image: "/images/pipeline-backend.jpg",
    icon: Code2,
    tag: "CODE GENERATION",
    position: "center",
  },
  {
    step: "04",
    title: "Design Database",
    description: "Relational schemas, indexes, and migration scripts are modeled.",
    image: "/images/pipeline-database.jpg",
    icon: Database,
    tag: "DATA MODEL",
    position: "left",
  },
  {
    step: "05",
    title: "Test Application",
    description: "Automated unit and integration tests verify behavior continuously.",
    image: "/images/pipeline-testing.jpg",
    icon: TestTube2,
    tag: "VERIFICATION",
    position: "right",
  },
  {
    step: "06",
    title: "Secure Application",
    description: "Vulnerability scanning and security hardening protect the codebase.",
    image: "/images/pipeline-security.jpg",
    icon: ShieldCheck,
    tag: "HARDENING",
    position: "center",
  },
  {
    step: "07",
    title: "Deploy Application",
    description: "Containerized builds, CI/CD pipelines, and cloud deployment are prepared.",
    image: "/images/pipeline-deployment.jpg",
    icon: Rocket,
    tag: "PRODUCTION",
    position: "center",
  },
];

const cardVariant: Variants = {
  hidden: {
    opacity: 0,
    y: 32,
    scale: 0.97,
    filter: "blur(4px)",
  },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      delay: i * 0.1,
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const imageVariant: Variants = {
  hidden: {
    scale: 1.06,
    filter: "brightness(0.9)",
  },
  visible: (i: number) => ({
    scale: 1,
    filter: "brightness(1)",
    transition: {
      delay: i * 0.1 + 0.05,
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const pathVariant: Variants = {
  hidden: {
    pathLength: 0,
    opacity: 0,
  },
  visible: {
    pathLength: 1,
    opacity: 0.45,
    transition: {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
}

const PARTICLE_PALETTE = [
  "rgba(168, 85, 247, ",  // Purple #A855F7
  "rgba(139, 92, 246, ",  // Violet #8B5CF6
  "rgba(192, 132, 252, ", // Lavender #C084FC
  "rgba(129, 140, 248, ", // Indigo #818CF8
];

export default function HowItWorksPipeline() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isInView = useInView(sectionRef, {
    amount: 0.1,
    once: false,
  });

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  const animationState = prefersReducedMotion ? "visible" : isInView ? "visible" : "hidden";

  /* ── Interactive Canvas Particle System for Workflow Section ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.width = canvas.offsetWidth * dpr;
      h = canvas.height = canvas.offsetHeight * dpr;
      initParticles(dpr);
    };

    const initParticles = (dpr: number) => {
      particles = [];
      const count = Math.min(
        55,
        Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 18000)
      );

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25 * dpr,
          vy: (Math.random() - 0.5) * 0.25 * dpr,
          r: (Math.random() * 1.5 + 0.8) * dpr,
          color: PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)],
          alpha: Math.random() * 0.45 + 0.2,
        });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const dpr = window.devicePixelRatio || 1;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      setMousePos({
        x: (e.clientX - rect.left) * dpr,
        y: (e.clientY - rect.top) * dpr,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    const LINK_DIST = 140 * dpr;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Draw subtle mouse radial glow
      if (mousePos.x > 0 && mousePos.y > 0) {
        const radGlow = ctx.createRadialGradient(
          mousePos.x,
          mousePos.y,
          0,
          mousePos.x,
          mousePos.y,
          200 * dpr
        );
        radGlow.addColorStop(0, "rgba(168, 85, 247, 0.05)");
        radGlow.addColorStop(0.5, "rgba(139, 92, 246, 0.02)");
        radGlow.addColorStop(1, "transparent");
        ctx.fillStyle = radGlow;
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 200 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Update and drift particles
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          // Mouse gentle repulsion
          const dx = mousePos.x - p.x;
          const dy = mousePos.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130 * dpr && dist > 0) {
            const force = (1 - dist / (130 * dpr)) * 0.5;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }

          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
        }
      }

      // 3. Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < LINK_DIST) {
            const op = (1 - dist / LINK_DIST) * 0.2;
            ctx.strokeStyle = `rgba(168, 85, 247, ${op})`;
            ctx.lineWidth = 0.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw glowing particles
      for (const p of particles) {
        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = "rgba(168, 85, 247, 0.8)";
        ctx.shadowBlur = 4 * dpr;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, [prefersReducedMotion, mousePos.x, mousePos.y]);

  return (
    <section
      ref={sectionRef}
      id="workflow"
      className="relative z-10 scroll-mt-28 bg-[#03050B] text-[#F8FAFC] border-b border-purple-500/10 px-4 py-20 sm:px-8 sm:py-28 lg:px-16 lg:py-36 transition-colors duration-300 overflow-hidden"
    >
      {/* ── Background Rich Purple Atmospheric Environment ── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
        {/* Deep Atmosphere Base */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 20%, rgba(76,29,149,0.22) 0%, rgba(30,10,50,0.4) 45%, #03050B 100%)",
          }}
        />

        {/* Technical Grid (Faint 48px with Purple Tone) */}
        <div className="absolute inset-0 opacity-[0.04] [background-image:linear-gradient(rgba(168,85,247,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(168,85,247,0.5)_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* Ambient Purple Radial Lighting */}
        <div className="absolute left-1/2 top-1/4 h-[600px] w-[750px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#8B5CF6]/12 via-[#A855F7]/16 to-[#6D28D9]/10 blur-[170px]" />
        <div className="absolute right-10 bottom-1/3 h-[500px] w-[500px] rounded-full bg-[#A855F7]/10 blur-[150px]" />
        <div className="absolute left-10 bottom-1/4 h-[450px] w-[450px] rounded-full bg-[#7C3AED]/8 blur-[140px]" />
      </div>

      {/* ── Moving Canvas Particles Behind Workflow ── */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 -z-5 h-full w-full opacity-80"
      />

      <div className="mx-auto max-w-[1360px]">
        {/* Section Header */}
        <motion.div
          initial="hidden"
          animate={animationState}
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
          }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-3.5 text-[11px] font-mono font-semibold uppercase tracking-[0.25em] text-[#C084FC] sm:text-xs">
            HOW SOLARAITH WORKS
          </p>

          <h2 className="text-3xl font-medium leading-[1.04] tracking-[-0.04em] text-[#F8FAFC] sm:text-5xl lg:text-6xl">
            From Idea To<br />
            <span
              style={{
                background: "linear-gradient(95deg, #A78BFA 0%, #C084FC 45%, #E879F9 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Production.
            </span>
          </h2>

          <p className="mt-5 text-sm leading-6 text-[#94A3B8] sm:text-base sm:leading-7 max-w-xl mx-auto">
            Each step of the software engineering lifecycle is handled by a specialized AI agent — working autonomously through one shared pipeline.
          </p>
        </motion.div>

        {/* ==========================================================
            DESKTOP ASYMMETRIC FLOWING COMPOSITION (lg:block)
            ========================================================== */}
        <div className="relative mt-16 sm:mt-20 hidden lg:block">
          
          {/* Animated SVG Flow Path Behind Cards */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full z-0 overflow-visible"
            viewBox="0 0 1000 1300"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="purplePipeGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#A855F7" stopOpacity="0.6" />
                <stop offset="40%" stopColor="#8B5CF6" stopOpacity="0.55" />
                <stop offset="75%" stopColor="#C084FC" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#E879F9" stopOpacity="0.6" />
              </linearGradient>
            </defs>

            {/* Dynamic Drawn Connection Path */}
            <motion.path
              d="M 280 130 C 450 130, 550 130, 720 130 C 720 230, 500 230, 500 370 C 500 480, 280 500, 280 620 C 450 620, 550 620, 720 620 C 720 730, 500 750, 500 870 L 500 1100"
              fill="none"
              stroke="url(#purplePipeGlow)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              initial="hidden"
              animate={animationState}
              variants={pathVariant}
            />

            {/* Traveling glowing pulses along the pipeline path */}
            {!prefersReducedMotion && isInView && (
              <>
                <circle r="3.2" fill="#C084FC" className="shadow-[0_0_12px_#C084FC]">
                  <animateMotion
                    dur="8.5s"
                    repeatCount="indefinite"
                    path="M 280 130 C 450 130, 550 130, 720 130 C 720 230, 500 230, 500 370 C 500 480, 280 500, 280 620 C 450 620, 550 620, 720 620 C 720 730, 500 750, 500 870 L 500 1100"
                  />
                </circle>

                <circle r="2.8" fill="#E879F9">
                  <animateMotion
                    dur="10.5s"
                    begin="2.2s"
                    repeatCount="indefinite"
                    path="M 280 130 C 450 130, 550 130, 720 130 C 720 230, 500 230, 500 370 C 500 480, 280 500, 280 620 C 450 620, 550 620, 720 620 C 720 730, 500 750, 500 870 L 500 1100"
                  />
                </circle>
              </>
            )}
          </svg>

          {/* Staggered Row 1: 01 Requirements & 02 Architecture */}
          <div className="relative z-10 grid grid-cols-2 gap-10 max-w-5xl mx-auto">
            <PipelineCard
              step={pipelineSteps[0]}
              index={0}
              animationState={animationState}
              isHovered={hoveredIndex === 0}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
            <PipelineCard
              step={pipelineSteps[1]}
              index={1}
              animationState={animationState}
              isHovered={hoveredIndex === 1}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* Connection Indicator Node */}
          <div className="relative z-10 my-4 flex justify-center">
            <motion.div
              initial="hidden"
              animate={animationState}
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: { scale: 1, opacity: 1, transition: { delay: 0.25, duration: 0.4 } },
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-400/40 bg-[#0e0a1f] text-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.3)]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.div>
          </div>

          {/* Staggered Row 2: 03 Backend (Centered Bridge) */}
          <div className="relative z-10 max-w-md mx-auto">
            <PipelineCard
              step={pipelineSteps[2]}
              index={2}
              animationState={animationState}
              isHovered={hoveredIndex === 2}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* Connection Indicator Node */}
          <div className="relative z-10 my-4 flex justify-center">
            <motion.div
              initial="hidden"
              animate={animationState}
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: { scale: 1, opacity: 1, transition: { delay: 0.38, duration: 0.4 } },
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-400/40 bg-[#0e0a1f] text-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.3)]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.div>
          </div>

          {/* Staggered Row 3: 04 Database & 05 Testing */}
          <div className="relative z-10 grid grid-cols-2 gap-10 max-w-5xl mx-auto">
            <PipelineCard
              step={pipelineSteps[3]}
              index={3}
              animationState={animationState}
              isHovered={hoveredIndex === 3}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
            <PipelineCard
              step={pipelineSteps[4]}
              index={4}
              animationState={animationState}
              isHovered={hoveredIndex === 4}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* Connection Indicator Node */}
          <div className="relative z-10 my-4 flex justify-center">
            <motion.div
              initial="hidden"
              animate={animationState}
              variants={{
                hidden: { scale: 0, opacity: 0 },
                visible: { scale: 1, opacity: 1, transition: { delay: 0.65, duration: 0.4 } },
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-400/40 bg-[#0e0a1f] text-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.3)]"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </motion.div>
          </div>

          {/* Staggered Row 4 & 5: 06 Security & 07 Deployment */}
          <div className="relative z-10 flex flex-col gap-6 max-w-md mx-auto">
            <PipelineCard
              step={pipelineSteps[5]}
              index={5}
              animationState={animationState}
              isHovered={hoveredIndex === 5}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />

            <div className="flex justify-center">
              <motion.div
                initial="hidden"
                animate={animationState}
                variants={{
                  hidden: { scale: 0, opacity: 0 },
                  visible: { scale: 1, opacity: 1, transition: { delay: 0.78, duration: 0.4 } },
                }}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-purple-400/40 bg-[#0e0a1f] text-[#C084FC] shadow-[0_0_12px_rgba(168,85,247,0.3)]"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </motion.div>
            </div>

            <PipelineCard
              step={pipelineSteps[6]}
              index={6}
              animationState={animationState}
              isHovered={hoveredIndex === 6}
              onHover={setHoveredIndex}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

        </div>

        {/* ==========================================================
            TABLET STAGGERED 2-COLUMN LAYOUT (md:block lg:hidden)
            ========================================================== */}
        <div className="relative mt-14 hidden md:grid md:grid-cols-2 gap-6 lg:hidden max-w-3xl mx-auto">
          {pipelineSteps.map((step, index) => (
            <div
              key={step.step}
              className={index === 6 ? "md:col-span-2 md:max-w-md md:mx-auto w-full" : ""}
            >
              <PipelineCard
                step={step}
                index={index}
                animationState={animationState}
                isHovered={hoveredIndex === index}
                onHover={setHoveredIndex}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          ))}
        </div>

        {/* ==========================================================
            MOBILE SEQUENTIAL SINGLE COLUMN (< md Viewports)
            ========================================================== */}
        <div className="relative mt-12 block md:hidden space-y-5">
          {/* Left Vertical Flow Connector */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 left-4 top-4 z-0 w-0.5 bg-gradient-to-b from-[#A855F7]/60 via-[#8B5CF6]/50 to-[#C084FC]/60"
          />

          {pipelineSteps.map((step, index) => {
            return (
              <div key={step.step} className="relative pl-9">
                {/* Flow Node Marker */}
                <div className="absolute left-[16px] top-6 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-purple-400 bg-[#C084FC] shadow-[0_0_8px_rgba(168,85,247,0.9)]" />

                <PipelineCard
                  step={step}
                  index={index}
                  animationState={animationState}
                  isHovered={hoveredIndex === index}
                  onHover={setHoveredIndex}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

function PipelineCard({
  step,
  index,
  animationState,
  isHovered,
  onHover,
  prefersReducedMotion,
}: {
  step: PipelineStep;
  index: number;
  animationState: "visible" | "hidden";
  isHovered: boolean;
  onHover: (index: number | null) => void;
  prefersReducedMotion: boolean | null;
}) {
  const Icon = step.icon;

  return (
    <motion.article
      custom={index}
      initial="hidden"
      animate={animationState}
      variants={cardVariant}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      whileHover={prefersReducedMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`group relative overflow-hidden rounded-2xl border bg-[#090714]/90 backdrop-blur-md shadow-md transition-all duration-300 ${
        isHovered
          ? "border-purple-400/60 shadow-[0_12px_36px_rgba(168,85,247,0.2),0_4px_16px_rgba(139,92,246,0.25)]"
          : "border-purple-500/15 hover:border-purple-400/40"
      }`}
    >
      {/* Top Image Container with Rich Purple Gradient Filter & Overlay */}
      <div className="relative h-40 sm:h-44 overflow-hidden rounded-t-2xl bg-[#090714]">
        <motion.img
          src={step.image}
          alt={step.title}
          loading="lazy"
          custom={index}
          initial="hidden"
          animate={animationState}
          variants={imageVariant}
          style={{
            filter: "hue-rotate(220deg) saturate(1.35) contrast(1.08) brightness(0.92)",
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />

        {/* Rich Purple / Violet Gradient Overlays (Completely eliminates blue/green shade) */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(9,7,20,0.1) 0%, rgba(30,10,50,0.45) 55%, #090714 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-50 mix-blend-color"
          style={{
            background:
              "linear-gradient(135deg, rgba(109,40,217,0.5) 0%, rgba(168,85,247,0.4) 50%, rgba(49,16,84,0.6) 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-purple-500/15 rounded-t-2xl" />

        {/* Step Badge + Icon Pill */}
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2 rounded-lg border border-purple-400/35 bg-[#0e0a1f]/90 px-2.5 py-1 text-[10px] font-mono font-bold text-[#C084FC] shadow-sm backdrop-blur-md">
          <Icon className="h-3.5 w-3.5 text-[#C084FC]" />
          <span>{step.step}</span>
        </div>

        {/* Stage Tag */}
        <div className="absolute right-3.5 top-3.5 rounded-full border border-purple-500/20 bg-[#0e0a1f]/85 px-2.5 py-0.5 text-[8px] font-mono font-bold tracking-widest text-[#A78BFA] uppercase backdrop-blur-sm">
          {step.tag}
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-[#F8FAFC] tracking-tight group-hover:text-[#C084FC] transition-colors duration-300">
            {step.title}
          </h3>

          <span className="flex h-2 w-2 rounded-full bg-[#C084FC] opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_8px_#C084FC]" />
        </div>

        <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
          {step.description}
        </p>

        {/* Footer telemetry */}
        <div className="mt-4 flex items-center justify-between border-t border-purple-500/15 pt-3 text-[9px] font-mono text-[#8B5CF6]/80">
          <span className="flex items-center gap-1.5 text-[#8B5CF6]">
            <CheckCircle2 className="h-3 w-3 text-[#C084FC]" />
            PIPELINE STAGE
          </span>
          <span className="font-semibold text-[#C084FC]">NODE {step.step} // READY</span>
        </div>
      </div>
    </motion.article>
  );
}
