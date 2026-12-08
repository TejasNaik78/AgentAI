import { useState, useRef, useEffect } from "react";
import {
  FileText,
  Boxes,
  Code2,
  Database,
  ShieldCheck,
  Rocket,
  type LucideIcon,
} from "lucide-react";

interface FeatureCardData {
  num: string;
  category: string;
  title: string;
  description: string;
  progress: number;
  icon: LucideIcon;
}

const FEATURE_CARDS: FeatureCardData[] = [
  {
    num: "01",
    category: "REQUIREMENTS",
    title: "Requirement Understanding",
    description: "Converts natural language into structured technical requirements.",
    progress: 92,
    icon: FileText,
  },
  {
    num: "02",
    category: "ARCHITECTURE",
    title: "AI Architecture",
    description: "Designs system architecture, services, boundaries, and dependencies.",
    progress: 89,
    icon: Boxes,
  },
  {
    num: "03",
    category: "CODE",
    title: "Full-Stack Generation",
    description: "Generates frontend, backend, APIs, and application logic.",
    progress: 90,
    icon: Code2,
  },
  {
    num: "04",
    category: "DATA",
    title: "Database Design",
    description: "Creates schemas, indexes, migrations, and production-ready data models.",
    progress: 91,
    icon: Database,
  },
  {
    num: "05",
    category: "QUALITY",
    title: "Automated Testing",
    description: "Generates unit, integration, and end-to-end tests.",
    progress: 88,
    icon: ShieldCheck,
  },
  {
    num: "06",
    category: "SECURITY / DEPLOY",
    title: "Production Deployment",
    description: "Handles security analysis, CI/CD, containers, and cloud deployment.",
    progress: 93,
    icon: Rocket,
  },
];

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
  "rgba(192, 132, 252, ", // Lavender #C084FC
  "rgba(168, 85, 247, ",  // Purple #A855F7
  "rgba(139, 92, 246, ",  // Violet #8B5CF6
  "rgba(34, 211, 238, ",  // Cyan #22D3EE
];

export default function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [featuresActive, setFeaturesActive] = useState(false);

  /* ── Section IntersectionObserver for Repeatable Animation Lifecycle ── */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setFeaturesActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Activates when entering viewport, resets when leaving
        setFeaturesActive(entry.isIntersecting);
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  /* ── Canvas Particle System (Continuous background animation) ── */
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
        38,
        Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 26000)
      );

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.16 * dpr,
          vy: (Math.random() - 0.5) * 0.16 * dpr,
          r: (Math.random() * 1.2 + 0.7) * dpr,
          color: PARTICLE_PALETTE[Math.floor(Math.random() * PARTICLE_PALETTE.length)],
          alpha: Math.random() * 0.28 + 0.12,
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

    const LINK_DIST = 130 * dpr;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      // Mouse subtle radial ambient glow
      if (mousePos.x > 0 && mousePos.y > 0) {
        const radGlow = ctx.createRadialGradient(
          mousePos.x,
          mousePos.y,
          0,
          mousePos.x,
          mousePos.y,
          180 * dpr
        );
        radGlow.addColorStop(0, "rgba(192, 132, 252, 0.04)");
        radGlow.addColorStop(0.5, "rgba(139, 92, 246, 0.015)");
        radGlow.addColorStop(1, "transparent");
        ctx.fillStyle = radGlow;
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 180 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drift particles smoothly
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        const dx = mousePos.x - p.x;
        const dy = mousePos.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 * dpr && dist > 0) {
          const force = (1 - dist / (120 * dpr)) * 0.3;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
      }

      // Thin connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < LINK_DIST) {
            const op = (1 - dist / LINK_DIST) * 0.14;
            ctx.strokeStyle = `rgba(168, 85, 247, ${op})`;
            ctx.lineWidth = 0.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Glowing nodes
      for (const p of particles) {
        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = "rgba(192, 132, 252, 0.5)";
        ctx.shadowBlur = 3 * dpr;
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
  }, [mousePos.x, mousePos.y]);

  // Left editorial content entrance transition
  const leftContentStyle: React.CSSProperties = {
    opacity: featuresActive ? 1 : 0,
    transform: featuresActive ? "translateX(0px)" : "translateX(-30px)",
    transition: featuresActive
      ? "opacity 800ms cubic-bezier(0.16, 1, 0.3, 1), transform 800ms cubic-bezier(0.16, 1, 0.3, 1)"
      : "opacity 200ms ease-out, transform 200ms ease-out",
  };

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative z-10 scroll-mt-28 bg-[#03050B] text-[#F8FAFC] border-b border-white/[0.08] px-4 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36 transition-colors duration-300 overflow-hidden"
    >
      {/* ── Background Atmosphere & Ambient Light Purple / Indigo Lighting ── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
        {/* Deep Dark Atmosphere Base with Soft Violet Undertone */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 65% at 50% 20%, rgba(28,18,52,0.65) 0%, rgba(12,11,26,0.92) 55%, #03050B 100%)",
          }}
        />

        {/* Technical Grid (Faint 48px) */}
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* Ambient Radial Lighting Glows */}
        <div className="absolute left-1/3 top-1/4 h-[550px] w-[750px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#8B5CF6]/12 via-[#A855F7]/14 to-[#C084FC]/10 blur-[160px]" />
        <div className="absolute right-10 bottom-1/4 h-[500px] w-[500px] rounded-full bg-[#8B5CF6]/8 blur-[150px]" />
        <div className="absolute left-10 bottom-10 h-[450px] w-[450px] rounded-full bg-[#C084FC]/8 blur-[140px]" />
      </div>

      {/* ── Moving Canvas Particles ── */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 -z-5 h-full w-full opacity-75"
      />

      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14 lg:items-start">

          {/* ══════════════════════════════════════════════════════════════
              LEFT EDITORIAL & TRAJECTORY COLUMN (approx 40%)
          ══════════════════════════════════════════════════════════════ */}
          <div
            style={leftContentStyle}
            className="lg:col-span-5 flex flex-col justify-between h-full lg:sticky lg:top-32"
          >
            <div>
              {/* Eyebrow */}
              <p className="mb-4 text-[11px] font-mono font-semibold uppercase tracking-[0.25em] text-[#C084FC] sm:text-xs">
                ENGINEERING CAPABILITIES
              </p>

              {/* Main Heading */}
              <h2 className="text-3xl font-medium leading-[1.04] tracking-[-0.04em] text-[#F8FAFC] sm:text-5xl lg:text-[3.5rem]">
                Everything Your
                <br />
                Team Needs To
                <br />
                <span
                  style={{
                    background: "linear-gradient(95deg, #D8B4FE 0%, #C084FC 45%, #8B5CF6 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Ship.
                </span>
              </h2>

              {/* Supporting Description */}
              <p className="mt-6 text-sm leading-6 text-[#94A3B8] sm:text-base sm:leading-7 max-w-md">
                Solaraith coordinates specialized AI agents across the engineering lifecycle — from understanding requirements to production deployment.
              </p>

              {/* Status Pill Badge */}
              <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-[#C084FC]/25 bg-[#16122C]/80 px-4 py-2 text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#F8FAFC] shadow-[0_0_14px_rgba(192,132,252,0.12)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22D3EE] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />
                </span>
                <span>6 CAPABILITIES · ALL SYSTEMS ONLINE</span>
              </div>
            </div>

            {/* ── Faint AI Engineering Network Visualization (Bottom Left) ── */}
            <div className="mt-12 lg:mt-16 relative w-full max-w-sm hidden sm:block">
              <EngineeringTrajectoryGraph featuresActive={featuresActive} />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════════
              RIGHT 2-COLUMN × 3-ROW CAPABILITIES GRID (approx 60%)
          ══════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
              {FEATURE_CARDS.map((card, index) => (
                <FeatureCard
                  key={card.num}
                  card={card}
                  index={index}
                  featuresActive={featuresActive}
                />
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   FEATURE CARD COMPONENT (2x3 Grid Cards matching Reference Image)
──────────────────────────────────────────────────────────────────────── */
function FeatureCard({
  card,
  index,
  featuresActive,
}: {
  card: FeatureCardData;
  index: number;
  featuresActive: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = card.icon;

  // Staggered sequential delay: 0ms, 100ms, 200ms, 300ms, 400ms, 500ms
  const delayMs = index * 100;

  // Card entrance transition: translateY(35px) + scale(0.97) + opacity 0 -> 1
  const cardEntranceStyle: React.CSSProperties = {
    opacity: featuresActive ? 1 : 0,
    transform: featuresActive
      ? "translateY(0px) scale(1)"
      : "translateY(35px) scale(0.97)",
    filter: featuresActive ? "blur(0px)" : "blur(4px)",
    pointerEvents: featuresActive ? "auto" : "none",
    transition: featuresActive
      ? `opacity 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, filter 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`
      : "opacity 200ms ease-out, transform 200ms ease-out, filter 200ms ease-out",
    willChange: "transform, opacity, filter",
  };

  return (
    <div style={cardEntranceStyle} className="w-full">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative overflow-hidden rounded-[20px] border p-6 transition-all duration-300 ease-out flex flex-col justify-between min-h-[205px] transform hover:-translate-y-1 ${
          isHovered
            ? "border-[#C084FC]/55 shadow-[0_16px_40px_rgba(0,0,0,0.65),0_0_30px_rgba(192,132,252,0.22)]"
            : "border-[#C084FC]/22 shadow-[0_8px_32px_rgba(0,0,0,0.48),0_0_20px_rgba(168,85,247,0.06)] hover:border-[#C084FC]/45"
        }`}
        style={{
          background:
            "linear-gradient(145deg, rgba(22, 17, 44, 0.88) 0%, rgba(13, 14, 28, 0.92) 50%, rgba(8, 11, 22, 0.96) 100%)",
        }}
      >
        {/* Top Light Purple Subtle Sheen Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C084FC]/35 to-transparent"
        />

        {/* Soft Purple Ambient Radial Glow inside card on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 h-32 w-32 rounded-full bg-[#C084FC]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-50"
        />

        {/* Card Header & Content */}
        <div className="relative z-10">
          {/* Top Row: Icon + Header text + Number in top-right */}
          <div className="flex items-start gap-3.5 justify-between">
            <div className="flex items-start gap-3.5 min-w-0">
              {/* Icon Container with subtle line icon and purple glow */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-[#C084FC]/30 bg-[#16122C]/90 text-[#C084FC] shadow-[0_0_14px_rgba(192,132,252,0.18)] transition-transform duration-300 group-hover:-translate-y-0.5">
                <Icon className="h-5 w-5 text-[#C084FC]" strokeWidth={2} />
              </div>

              {/* Category & Title */}
              <div className="min-w-0">
                <p className="text-[9.5px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#C084FC]">
                  {card.category}
                </p>
                <h3 className="text-[15px] sm:text-[16px] font-bold text-[#F8FAFC] tracking-tight leading-snug group-hover:text-[#D8B4FE] transition-colors duration-300 mt-0.5">
                  {card.title}
                </h3>
              </div>
            </div>

            {/* Agent Number in top-right */}
            <span className="font-mono text-xs sm:text-[13px] font-bold text-[#C084FC] shrink-0">
              {card.num}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-[12.5px] leading-relaxed text-[#94A3B8] mt-3">
            {card.description}
          </p>
        </div>

        {/* Capability Progress Bar */}
        <div className="mt-4 pt-2 relative z-10">
          <div className="flex items-center justify-between text-[9px] font-mono font-semibold uppercase tracking-widest text-[#64748B] mb-1.5">
            <span>CAPABILITY</span>
            <span className="text-[#22D3EE] font-bold text-[10.5px]">
              {card.progress}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: featuresActive ? `${card.progress}%` : "0%",
                background:
                  "linear-gradient(90deg, #6366F1 0%, #8B5CF6 50%, #22D3EE 100%)",
                boxShadow: featuresActive
                  ? "0 0 10px rgba(34,211,238,0.4)"
                  : "none",
                transition: featuresActive
                  ? `width 1000ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs + 250}ms, box-shadow 1000ms ease ${delayMs + 250}ms`
                  : "width 200ms ease-out, box-shadow 200ms ease-out",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────
   ENGINEERING TRAJECTORY GRAPH (Bottom Left AI Network Visualization)
──────────────────────────────────────────────────────────────────────── */
function EngineeringTrajectoryGraph({
  featuresActive,
}: {
  featuresActive: boolean;
}) {
  const nodes = [
    { label: "REQUIREMENTS", x: 20, y: 140 },
    { label: "ARCHITECTURE", x: 90, y: 110 },
    { label: "DATA", x: 170, y: 95 },
    { label: "TESTING", x: 240, y: 65 },
    { label: "DEPLOYMENT", x: 310, y: 25 },
  ];

  return (
    <div className="relative w-full h-[170px] select-none pointer-events-none opacity-85">
      <svg className="w-full h-full overflow-visible" viewBox="0 0 350 170" fill="none">
        {/* Subtle Constellation Mesh Lines */}
        <line x1="20" y1="140" x2="90" y2="110" stroke="rgba(192,132,252,0.2)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="90" y1="110" x2="170" y2="95" stroke="rgba(192,132,252,0.2)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="170" y1="95" x2="240" y2="65" stroke="rgba(192,132,252,0.2)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="240" y1="65" x2="310" y2="25" stroke="rgba(192,132,252,0.2)" strokeWidth="1" strokeDasharray="3 3" />

        <line x1="90" y1="110" x2="130" y2="150" stroke="rgba(139,92,246,0.12)" strokeWidth="0.8" />
        <line x1="170" y1="95" x2="210" y2="135" stroke="rgba(139,92,246,0.12)" strokeWidth="0.8" />
        <line x1="240" y1="65" x2="280" y2="110" stroke="rgba(139,92,246,0.12)" strokeWidth="0.8" />
        <circle cx="130" cy="150" r="1.5" fill="#8B5CF6" opacity="0.4" />
        <circle cx="210" cy="135" r="1.5" fill="#8B5CF6" opacity="0.4" />
        <circle cx="280" cy="110" r="1.5" fill="#8B5CF6" opacity="0.4" />

        {/* Main Curved Glow Trajectory Line */}
        <path
          d="M 20 140 Q 130 130 200 80 T 310 25"
          stroke="url(#trajectoryGlow)"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          style={{
            strokeDasharray: 400,
            strokeDashoffset: featuresActive ? 0 : 400,
            transition: "stroke-dashoffset 1200ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />

        {/* Milestone Nodes */}
        {nodes.map((node, i) => (
          <g key={node.label}>
            {/* Outer Glow Halo */}
            <circle
              cx={node.x}
              cy={node.y}
              r={i === 4 ? "7" : "5"}
              fill="rgba(192,132,252,0.25)"
              className="transition-all duration-700"
              style={{
                transform: featuresActive ? "scale(1)" : "scale(0)",
                transformOrigin: `${node.x}px ${node.y}px`,
                transitionDelay: `${i * 150}ms`,
              }}
            />
            {/* Inner Glowing Center */}
            <circle
              cx={node.x}
              cy={node.y}
              r={i === 4 ? "4" : "3"}
              fill={i === 4 ? "#22D3EE" : "#C084FC"}
              className="transition-all duration-700"
              style={{
                transform: featuresActive ? "scale(1)" : "scale(0)",
                transformOrigin: `${node.x}px ${node.y}px`,
                transitionDelay: `${i * 150}ms`,
              }}
            />

            {/* Label Text */}
            <text
              x={node.x + (i === 4 ? 12 : i % 2 === 0 ? -6 : 8)}
              y={node.y + (i === 4 ? 4 : i % 2 === 0 ? 16 : -10)}
              fill="#94A3B8"
              fontSize="7.5"
              fontFamily="monospace"
              fontWeight="600"
              letterSpacing="0.12em"
              textAnchor={i === 4 ? "start" : i % 2 === 0 ? "middle" : "start"}
              className="transition-opacity duration-700"
              style={{
                opacity: featuresActive ? 0.85 : 0,
                transitionDelay: `${i * 150 + 100}ms`,
              }}
            >
              {node.label}
            </text>
          </g>
        ))}

        {/* Gradient Definition */}
        <defs>
          <linearGradient id="trajectoryGlow" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#C084FC" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
