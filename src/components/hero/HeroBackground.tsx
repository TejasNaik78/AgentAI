import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  alpha: number;
}

interface DataChar {
  x: number;
  y: number;
  char: string;
  alpha: number;
  speed: number;
}

const PALETTE = [
  "rgba(34, 211, 238, ",   // Cyan #22D3EE
  "rgba(99, 102, 241, ",   // Indigo #6366F1
  "rgba(139, 92, 246, ",   // Soft Violet #8B5CF6
];

const DATA_CHARS = ["0", "1", "8", "3", "S", "B", "A", "9", "4", "F"];

export default function HeroBackground({
  mouseOffset,
}: {
  mouseOffset: { x: number; y: number };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const [cursorPos, setCursorPos] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let dataChars: DataChar[] = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.width = canvas.offsetWidth * dpr;
      h = canvas.height = canvas.offsetHeight * dpr;
      initElements(dpr);
    };

    const initElements = (dpr: number) => {
      particles = [];
      dataChars = [];

      const pCount = Math.min(
        45,
        Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 20000)
      );

      for (let i = 0; i < pCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.2 * dpr,
          vy: (Math.random() - 0.5) * 0.2 * dpr,
          r: (Math.random() * 1.3 + 0.8) * dpr,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          alpha: Math.random() * 0.4 + 0.15,
        });
      }

      for (let i = 0; i < 25; i++) {
        dataChars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          char: DATA_CHARS[Math.floor(Math.random() * DATA_CHARS.length)],
          alpha: Math.random() * 0.1 + 0.03,
          speed: (Math.random() * 0.12 + 0.04) * dpr,
        });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const dpr = window.devicePixelRatio || 1;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      setCursorPos({
        x: (e.clientX - rect.left) * dpr,
        y: (e.clientY - rect.top) * dpr,
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    const LINK_DIST = 130 * dpr;

    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Draw subtle background digital data characters
      ctx.font = `${Math.floor(10 * dpr)}px 'JetBrains Mono', monospace`;
      ctx.textAlign = "center";
      for (const ch of dataChars) {
        if (!prefersReduced) {
          ch.y -= ch.speed;
          if (ch.y < 0) {
            ch.y = h;
            ch.x = Math.random() * w;
          }
        }
        ctx.fillStyle = `rgba(139, 92, 246, ${ch.alpha})`;
        ctx.fillText(ch.char, ch.x, ch.y);
      }

      // 2. Cursor subtle glow
      if (cursorPos.x > 0 && cursorPos.y > 0) {
        const radGlow = ctx.createRadialGradient(
          cursorPos.x,
          cursorPos.y,
          0,
          cursorPos.x,
          cursorPos.y,
          180 * dpr
        );
        radGlow.addColorStop(0, "rgba(34, 211, 238, 0.04)");
        radGlow.addColorStop(0.5, "rgba(139, 92, 246, 0.02)");
        radGlow.addColorStop(1, "transparent");
        ctx.fillStyle = radGlow;
        ctx.beginPath();
        ctx.arc(cursorPos.x, cursorPos.y, 180 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Update and drift particles with cursor repulsion
      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;

          const dx = cursorPos.x - p.x;
          const dy = cursorPos.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 * dpr && dist > 0) {
            const force = (1 - dist / (120 * dpr)) * 0.5;
            p.x += (dx / dist) * force;
            p.y += (dy / dist) * force;
          }

          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
        }
      }

      // 4. Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < LINK_DIST) {
            const op = (1 - dist / LINK_DIST) * 0.16;
            ctx.strokeStyle = `rgba(99, 102, 241, ${op})`;
            ctx.lineWidth = 0.5 * dpr;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // 5. Draw particles
      for (const p of particles) {
        ctx.beginPath();
        ctx.fillStyle = `${p.color}${p.alpha})`;
        ctx.shadowColor = "rgba(139, 92, 246, 0.7)";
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
  }, [prefersReduced, cursorPos.x, cursorPos.y]);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-black select-none">
      
      {/* ── Background Video with Cool Purple Color Grading (Matching Source HTML) ── */}
      <div
        className="absolute inset-0 h-full w-full overflow-hidden transition-transform duration-700 ease-out"
        style={{
          transform: `translate(${mouseOffset.x * 2}px, ${mouseOffset.y * 2}px)`,
        }}
      >
        <video
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          style={{
            filter: "hue-rotate(245deg) saturate(1.8) brightness(0.85) contrast(1.15)",
          }}
          autoPlay
          muted
          loop
          playsInline
        >
          <source src="/videos/hero-wave.mp4" type="video/mp4" />
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260809_012548_ef22562c-c0ae-4816-ad9d-f8922af4e6a7.mp4"
            type="video/mp4"
          />
        </video>

        {/* Deep Indigo/Purple Tint Overlay (Guarantees zero warm tones) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(8,11,22,0.4) 0%, rgba(49,32,92,0.35) 50%, rgba(17,17,39,0.5) 100%)",
            mixBlendMode: "color",
          }}
        />
      </div>

      {/* ── Atmospheric Radial Glow Overlay (From HTML) ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 55% at 50% 48%, rgba(109,74,255,0.18) 0%, rgba(49,32,92,0.15) 45%, rgba(8,11,22,0.8) 75%, #03050B 100%), linear-gradient(180deg, rgba(3,5,11,0.65) 0%, transparent 22%, transparent 70%, #03050B 100%)",
        }}
      />

      {/* ── Real-Time Interactive Particle & Data Canvas ── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 z-1 h-full w-full pointer-events-none transition-transform duration-500 ease-out"
        style={{
          transform: `translate(${mouseOffset.x * 3.5}px, ${mouseOffset.y * 3.5}px)`,
        }}
      />

      {/* ── Central Text Readability Mask (Maximizes Headline Contrast) ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-2 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 43%, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)",
        }}
      />
    </div>
  );
}
