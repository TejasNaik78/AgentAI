import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  c: string;
}

interface Pulse {
  a: Particle;
  b: Particle;
  t: number;
  speed: number;
}

const COLORS = ["86,217,245", "176,140,242", "139,110,240", "255,157,92"];

export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let pulseInterval: ReturnType<typeof setInterval>;
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let pulses: Pulse[] = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.width = canvas.offsetWidth * dpr;
      h = canvas.height = canvas.offsetHeight * dpr;
    };

    resize();
    window.addEventListener("resize", resize);

    const dpr = window.devicePixelRatio || 1;
    const count = Math.min(
      90,
      Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 14000)
    );

    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25 * dpr,
        vy: (Math.random() - 0.5) * 0.25 * dpr,
        r: (Math.random() * 1.6 + 0.6) * dpr,
        c: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    }

    const spawnPulse = () => {
      if (particles.length < 2) return;
      const a = particles[Math.floor(Math.random() * particles.length)];
      const b = particles[Math.floor(Math.random() * particles.length)];
      pulses.push({ a, b, t: 0, speed: 0.006 + Math.random() * 0.006 });
    };

    pulseInterval = setInterval(spawnPulse, 700);

    const LINK_DIST = 150 * dpr;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
        }
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;
      }

      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            const op = (1 - dist / LINK_DIST) * 0.35;
            ctx.strokeStyle = `rgba(120,180,235,${op})`;
            ctx.lineWidth = 0.6 * dpr;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particle nodes with glow
      for (const p of particles) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${p.c},0.85)`;
        ctx.shadowColor = `rgba(${p.c},0.9)`;
        ctx.shadowBlur = 6 * dpr;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Draw traveling signal pulses
      if (!prefersReduced) {
        pulses.forEach((pl) => (pl.t += pl.speed));
        pulses = pulses.filter((pl) => pl.t < 1);
        for (const pl of pulses) {
          const x = pl.a.x + (pl.b.x - pl.a.x) * pl.t;
          const y = pl.a.y + (pl.b.y - pl.a.y) * pl.t;
          ctx.beginPath();
          ctx.fillStyle = "rgba(255,210,150,0.95)";
          ctx.shadowColor = "rgba(255,210,150,1)";
          ctx.shadowBlur = 10 * dpr;
          ctx.arc(x, y, 1.8 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      window.removeEventListener("resize", resize);
      clearInterval(pulseInterval);
      cancelAnimationFrame(animId);
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    />
  );
}
