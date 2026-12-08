import { useState, useRef, useEffect } from "react";
import {
  Layers3,
  Network,
  Code2,
  Database,
  FlaskConical,
  GitBranch,
  Infinity as InfinityIcon,
  type LucideIcon,
} from "lucide-react";

export interface AgentItem {
  id: string;
  number: string;
  name: string;
  status: string;
  description: string;
  activity: number;
  icon: LucideIcon;
  image: string;
  side: "left" | "right";
  objectPosition?: string;
}

export const allAgents: AgentItem[] = [
  {
    id: "requirement",
    number: "01",
    name: "REQUIREMENT AGENT",
    status: "UNDERSTAND",
    description: "Turns natural language intent into structured technical requirements.",
    activity: 88,
    icon: Layers3,
    image: "/images/agents/agent-01-requirement.jpg",
    side: "left",
  },
  {
    id: "architecture",
    number: "02",
    name: "ARCHITECTURE AGENT",
    status: "PLAN",
    description: "Maps systems, microservices, system boundaries, and service maps.",
    activity: 76,
    icon: Network,
    image: "/images/agents/agent-02-architecture.jpg",
    side: "right",
  },
  {
    id: "frontend",
    number: "03",
    name: "FRONTEND AGENT",
    status: "BUILD",
    description: "Creates responsive React interfaces, design systems, and reusable components.",
    activity: 68,
    icon: Layers3,
    image: "/images/agents/agent-03-frontend.jpg",
    side: "left",
  },
  {
    id: "backend",
    number: "04",
    name: "BACKEND AGENT",
    status: "BUILD",
    description: "Generates secure REST services, authentication logic, and API handlers.",
    activity: 68,
    icon: Code2,
    image: "/images/agents/agent-04-backend.jpg",
    side: "right",
  },
  {
    id: "database",
    number: "05",
    name: "DATABASE AGENT",
    status: "BUILD",
    description: "Models durable relational schemas, indexes, and migration scripts.",
    activity: 72,
    icon: Database,
    image: "/images/agents/agent-05-database.jpg",
    side: "left",
  },
  {
    id: "testing",
    number: "06",
    name: "TESTING AGENT",
    status: "TEST",
    description: "Generates unit and integration test suites to verify reliability continuously.",
    activity: 45,
    icon: FlaskConical,
    image: "/images/agents/agent-06-testing.jpg",
    side: "right",
  },
  {
    id: "codereview",
    number: "07",
    name: "CODE REVIEW AGENT",
    status: "REVIEW",
    description: "Inspects code quality, security vulnerabilities, and optimization opportunities.",
    activity: 38,
    icon: GitBranch,
    image: "/images/agents/agent-07-codereview.jpg",
    side: "left",
  },
  {
    id: "devops",
    number: "08",
    name: "DEVOPS AGENT",
    status: "DEPLOY",
    description: "Prepares containers, CI/CD pipelines, and cloud deployments.",
    activity: 25,
    icon: InfinityIcon,
    image: "/images/agents/agent-08-devops.jpg",
    side: "right",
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

export default function Agents() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });
  const [agentsActive, setAgentsActive] = useState(false);

  /* ── Section IntersectionObserver for Animation Lifecycle ── */
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setAgentsActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Active when in view, resets to false when leaving section
        setAgentsActive(entry.isIntersecting);
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  /* ── Interactive Canvas Particle System for Agents Section ── */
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
        42,
        Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 24000)
      );

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.16 * dpr,
          vy: (Math.random() - 0.5) * 0.16 * dpr,
          r: (Math.random() * 1.2 + 0.8) * dpr,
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

    const LINK_DIST = 135 * dpr;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle mouse radial glow in soft purple
      if (mousePos.x > 0 && mousePos.y > 0) {
        const radGlow = ctx.createRadialGradient(
          mousePos.x,
          mousePos.y,
          0,
          mousePos.x,
          mousePos.y,
          190 * dpr
        );
        radGlow.addColorStop(0, "rgba(192, 132, 252, 0.045)");
        radGlow.addColorStop(0.5, "rgba(139, 92, 246, 0.018)");
        radGlow.addColorStop(1, "transparent");
        ctx.fillStyle = radGlow;
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, 190 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Drift particles smoothly
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        const dx = mousePos.x - p.x;
        const dy = mousePos.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 125 * dpr && dist > 0) {
          const force = (1 - dist / (125 * dpr)) * 0.32;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
      }

      // 3. Draw thin connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < LINK_DIST) {
            const op = (1 - dist / LINK_DIST) * 0.16;
            ctx.strokeStyle = `rgba(168, 85, 247, ${op})`;
            ctx.lineWidth = 0.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // 4. Draw glowing particle nodes
      for (const p of particles) {
        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = "rgba(192, 132, 252, 0.55)";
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

  return (
    <section
      ref={sectionRef}
      id="agents"
      className="relative z-10 scroll-mt-28 bg-[#03050B] text-[#F8FAFC] border-b border-white/[0.08] px-4 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-36 transition-colors duration-300 overflow-hidden"
    >
      {/* ── Background Atmosphere & Ambient Light Purple Lighting ── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 select-none">
        {/* Deep Dark Atmosphere Base with Soft Violet Undertone */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 65% at 50% 15%, rgba(28,18,52,0.65) 0%, rgba(12,11,26,0.92) 55%, #03050B 100%)",
          }}
        />

        {/* Technical Grid (Faint 48px) */}
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.4)_1px,transparent_1px)] [background-size:48px_48px]" />

        {/* Refined Ambient Light Purple / Lavender Radial Lights */}
        <div className="absolute left-1/2 top-1/4 h-[580px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#8B5CF6]/12 via-[#A855F7]/14 to-[#C084FC]/10 blur-[160px]" />
        <div className="absolute right-10 bottom-1/3 h-[520px] w-[520px] rounded-full bg-[#A855F7]/9 blur-[150px]" />
        <div className="absolute left-10 bottom-1/4 h-[480px] w-[480px] rounded-full bg-[#C084FC]/8 blur-[140px]" />
      </div>

      {/* ── Moving Canvas Particles ── */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 -z-5 h-full w-full opacity-75"
      />

      <div className="mx-auto max-w-[1440px]">
        {/* ── Centered Section Header ── */}
        <div className="mx-auto max-w-3xl text-center mb-20 sm:mb-28">
          <p className="mb-3.5 text-[11px] font-mono font-semibold uppercase tracking-[0.25em] text-[#C084FC] sm:text-xs">
            THE AGENT SYSTEM
          </p>

          <h2 className="text-3xl font-medium leading-[1.04] tracking-[-0.04em] text-[#F8FAFC] sm:text-5xl lg:text-6xl">
            Meet Your{" "}
            <span
              style={{
                background: "linear-gradient(95deg, #D8B4FE 0%, #C084FC 40%, #A855F7 75%, #8B5CF6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              AI Engineering
            </span>
            <br />
            Team.
          </h2>

          <p className="mt-5 text-sm leading-6 text-[#94A3B8] sm:text-base sm:leading-7 max-w-xl mx-auto">
            Autonomous specialized agents coordinate continuously across the entire software development lifecycle.
          </p>
        </div>

        {/* ── Alternating Zig-Zag Pipeline Layout (Desktop) ── */}
        <div className="relative">
          {/* Central Vertical Pipeline Line */}
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute left-1/2 top-8 bottom-8 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#C084FC]/40 via-[#8B5CF6]/30 to-[#C084FC]/40"
          />

          {/* Mobile Left Vertical Connector Line */}
          <div
            aria-hidden="true"
            className="block lg:hidden pointer-events-none absolute left-4 sm:left-6 top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#C084FC]/40 via-[#8B5CF6]/30 to-[#C084FC]/40"
          />

          <div className="space-y-12 sm:space-y-16 lg:space-y-20">
            {allAgents.map((agent, index) => (
              <ZigZagAgentRow
                key={agent.id}
                agent={agent}
                index={index}
                agentsActive={agentsActive}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ZigZagAgentRow({
  agent,
  index,
  agentsActive,
}: {
  agent: AgentItem;
  index: number;
  agentsActive: boolean;
}) {
  const isLeft = agent.side === "left";
  const [isHovered, setIsHovered] = useState(false);
  const Icon = agent.icon;

  // Stagger calculation: 0ms, 180ms, 360ms, 540ms, 720ms, 900ms, 1080ms, 1260ms
  const delayMs = index * 180;

  // Entrance reveal styles: Sequential entrance when active, instant clean reset when inactive
  const entranceStyle: React.CSSProperties = {
    opacity: agentsActive ? 1 : 0,
    transform: agentsActive
      ? "translateX(0px) scale(1)"
      : isLeft
      ? "translateX(-140px) scale(0.96)"
      : "translateX(140px) scale(0.96)",
    filter: agentsActive ? "blur(0px)" : "blur(6px)",
    pointerEvents: agentsActive ? "auto" : "none",
    transition: agentsActive
      ? `opacity 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, filter 800ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`
      : "opacity 200ms ease-out, transform 200ms ease-out, filter 200ms ease-out",
    willChange: "transform, opacity, filter",
  };

  // Central node reveal style
  const nodeStyle: React.CSSProperties = {
    opacity: agentsActive ? 1 : 0.35,
    transform: agentsActive ? "scale(1)" : "scale(0.85)",
    borderColor: agentsActive ? "rgba(192, 132, 252, 0.9)" : "rgba(139, 92, 246, 0.25)",
    boxShadow: agentsActive
      ? "0 0 16px rgba(192,132,252,0.55), 0 0 8px rgba(34,211,238,0.3)"
      : "none",
    transition: agentsActive
      ? `all 600ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`
      : "all 200ms ease-out",
  };

  const mobileNodeStyle: React.CSSProperties = {
    opacity: agentsActive ? 1 : 0.35,
    transform: agentsActive ? "scale(1)" : "scale(0.85)",
    borderColor: agentsActive ? "rgba(192, 132, 252, 0.9)" : "rgba(139, 92, 246, 0.25)",
    boxShadow: agentsActive
      ? "0 0 10px rgba(192,132,252,0.5)"
      : "none",
    transition: agentsActive
      ? `all 600ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`
      : "all 200ms ease-out",
  };

  return (
    <div
      className="relative flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-0 pl-10 sm:pl-14 lg:pl-0 max-w-[1360px] mx-auto"
    >
      {/* ── Central Node Indicator (Desktop) ── */}
      <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 items-center justify-center pointer-events-none">
        <div
          style={nodeStyle}
          className="flex h-8 w-8 items-center justify-center rounded-full border bg-[#0E0C1E] text-[10.5px] font-mono font-bold text-[#C084FC]"
        >
          {agent.number}
        </div>
      </div>

      {/* ── Mobile Flow Node Marker ── */}
      <div className="flex lg:hidden absolute left-4 sm:left-6 top-8 -translate-x-1/2 z-20 items-center justify-center pointer-events-none">
        <div
          style={mobileNodeStyle}
          className="flex h-6 w-6 items-center justify-center rounded-full border bg-[#0E0C1E] text-[9px] font-mono font-bold text-[#C084FC]"
        >
          {agent.number}
        </div>
      </div>

      {/* ── Left Column Slot (Enlarged Card with Light Purple Shade) ── */}
      <div className="w-full lg:w-[48%] flex justify-end relative">
        {/* Subtle connector line on desktop */}
        {isLeft && (
          <div
            aria-hidden="true"
            className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-4 lg:w-8 h-[1px] bg-gradient-to-r from-transparent via-[#A855F7]/35 to-[#C084FC]/50 pointer-events-none z-10"
          />
        )}
        {isLeft && (
          <div style={entranceStyle} className="w-full max-w-[600px]">
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className={`w-full min-h-[200px] sm:min-h-[210px] group relative overflow-hidden rounded-[20px] border p-5 sm:p-6 lg:p-6.5 transition-all duration-300 ease-out flex flex-col justify-between transform hover:-translate-y-1 ${
                isHovered
                  ? "border-[#C084FC]/55 shadow-[0_16px_44px_rgba(0,0,0,0.65),0_0_32px_rgba(192,132,252,0.22),0_0_12px_rgba(34,211,238,0.12)]"
                  : "border-[#C084FC]/22 shadow-[0_8px_32px_rgba(0,0,0,0.48),0_0_20px_rgba(168,85,247,0.08)] hover:border-[#C084FC]/45"
              }`}
              style={{
                background:
                  "linear-gradient(145deg, rgba(22, 17, 44, 0.90) 0%, rgba(13, 14, 28, 0.92) 50%, rgba(8, 11, 22, 0.96) 100%)",
              }}
            >
              {/* Top Light Purple Subtle Sheen Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C084FC]/40 to-transparent"
              />
              {/* Soft Purple Ambient Radial Glow inside card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-[#C084FC]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-60"
              />
              <AgentCardContent
                agent={agent}
                isHovered={isHovered}
                Icon={Icon}
                agentsActive={agentsActive}
                delayMs={delayMs}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Right Column Slot (Enlarged Card with Light Purple Shade) ── */}
      <div className="w-full lg:w-[48%] flex justify-start relative">
        {/* Subtle connector line on desktop */}
        {!isLeft && (
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-4 lg:w-8 h-[1px] bg-gradient-to-r from-[#C084FC]/50 via-[#A855F7]/35 to-transparent pointer-events-none z-10"
          />
        )}
        {!isLeft && (
          <div style={entranceStyle} className="w-full max-w-[600px]">
            <div
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              className={`w-full min-h-[200px] sm:min-h-[210px] group relative overflow-hidden rounded-[20px] border p-5 sm:p-6 lg:p-6.5 transition-all duration-300 ease-out flex flex-col justify-between transform hover:-translate-y-1 ${
                isHovered
                  ? "border-[#C084FC]/55 shadow-[0_16px_44px_rgba(0,0,0,0.65),0_0_32px_rgba(192,132,252,0.22),0_0_12px_rgba(34,211,238,0.12)]"
                  : "border-[#C084FC]/22 shadow-[0_8px_32px_rgba(0,0,0,0.48),0_0_20px_rgba(168,85,247,0.08)] hover:border-[#C084FC]/45"
              }`}
              style={{
                background:
                  "linear-gradient(145deg, rgba(22, 17, 44, 0.90) 0%, rgba(13, 14, 28, 0.92) 50%, rgba(8, 11, 22, 0.96) 100%)",
              }}
            >
              {/* Top Light Purple Subtle Sheen Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C084FC]/40 to-transparent"
              />
              {/* Soft Purple Ambient Radial Glow inside card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full bg-[#C084FC]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 opacity-60"
              />
              <AgentCardContent
                agent={agent}
                isHovered={isHovered}
                Icon={Icon}
                agentsActive={agentsActive}
                delayMs={delayMs}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AgentCardContent({
  agent,
  isHovered,
  Icon,
  agentsActive,
  delayMs,
}: {
  agent: AgentItem;
  isHovered: boolean;
  Icon: LucideIcon;
  agentsActive: boolean;
  delayMs: number;
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-5 justify-between w-full h-full relative z-10">
      {/* Left Icon with Light Purple Glow Box */}
      <div className="hidden sm:flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl border border-[#C084FC]/35 bg-[#1C1635]/90 text-[#D8B4FE] shadow-[0_0_16px_rgba(192,132,252,0.22)] self-start sm:self-center transition-all duration-300 group-hover:border-[#C084FC]/60 group-hover:shadow-[0_0_20px_rgba(192,132,252,0.35)]">
        <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-[#C084FC]" strokeWidth={2.2} />
      </div>

      {/* Middle Info + Progress */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        <div>
          {/* Header Row: Mobile Icon, Name, Number, Status */}
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <div className="flex sm:hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C084FC]/35 bg-[#1C1635] text-[#C084FC]">
              <Icon className="h-4.5 w-4.5 text-[#C084FC]" strokeWidth={2.2} />
            </div>
            <h3 className="text-sm sm:text-[14.5px] font-bold uppercase tracking-wider text-[#F8FAFC] group-hover:text-[#D8B4FE] transition-colors duration-300">
              {agent.name}
            </h3>
            <span className="font-mono text-xs sm:text-[13px] font-bold text-[#C084FC]">
              {agent.number}
            </span>
            <span className="rounded-full border border-[#C084FC]/35 bg-[#1C1635]/85 px-2.5 py-0.5 font-mono text-[8.5px] sm:text-[9px] font-bold uppercase tracking-wider text-[#D8B4FE]">
              {agent.status}
            </span>
          </div>

          <p className="text-xs sm:text-[13px] leading-relaxed text-[#94A3B8]">
            {agent.description}
          </p>
        </div>

        {/* Activity Progress */}
        <div className="mt-4 sm:mt-3.5">
          <div className="flex items-center justify-between text-[9px] font-mono font-semibold uppercase tracking-widest text-[#94A3B8] mb-1.5">
            <span>ACTIVITY</span>
            <span className="text-[#C084FC] font-bold text-[10.5px]">{agent.activity}%</span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: agentsActive ? `${agent.activity}%` : "0%",
                background: "linear-gradient(90deg, #8B5CF6 0%, #A855F7 50%, #C084FC 100%)",
                boxShadow: agentsActive ? "0 0 10px rgba(192,132,252,0.45)" : "none",
                transition: agentsActive
                  ? `width 1000ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs + 200}ms, box-shadow 1000ms ease ${delayMs + 200}ms`
                  : "width 200ms ease-out, box-shadow 200ms ease-out",
              }}
            />
          </div>
        </div>
      </div>

      {/* Right Image Container - Full Image Panel with Soft Purple Frame */}
      <div className="relative w-full sm:w-[140px] lg:w-[155px] h-[190px] sm:h-[140px] lg:h-[155px] shrink-0 overflow-hidden rounded-[16px] border border-[#C084FC]/22 bg-[#0E0C1C] self-center transition-all duration-500 group-hover:border-[#C084FC]/50 group-hover:shadow-[0_0_20px_rgba(192,132,252,0.25)]">
        <img
          src={agent.image}
          alt={agent.name}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          style={{
            objectPosition: agent.objectPosition || "center",
            filter: isHovered
              ? "contrast(1.20) brightness(0.98) saturate(1.18)"
              : "contrast(1.15) brightness(0.92) saturate(1.10)",
          }}
          loading="lazy"
        />

        {/* ── Image Panel Color Treatment & Purple Gradient Overlays ── */}
        {/* Deep dark tone grading overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#120F24]/50 via-[#1C1635]/25 to-[#080B16]/30" />

        {/* Subtle light purple/violet cool color tint */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40 mix-blend-color"
          style={{
            background: "linear-gradient(135deg, #1C1635 0%, #8B5CF6 50%, #C084FC 100%)",
          }}
        />

        {/* Directional blend into card content */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#140F2A]/45 via-transparent to-transparent hidden sm:block" />

        {/* Subtle inner border ring */}
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/[0.08] rounded-[16px]" />
      </div>
    </div>
  );
}




