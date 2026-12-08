import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bot, Zap, ShieldCheck, GitBranch, type LucideIcon } from "lucide-react";

interface StatItem {
  icon: LucideIcon;
  target?: number;
  suffix?: string;
  staticValue?: string;
  label: string;
}

const statsData: StatItem[] = [
  {
    icon: Bot,
    target: 8,
    label: "AI Agents",
  },
  {
    icon: Zap,
    target: 10,
    suffix: "x",
    label: "Faster Delivery",
  },
  {
    icon: ShieldCheck,
    target: 99.9,
    suffix: "%",
    label: "Reliability",
  },
  {
    icon: GitBranch,
    staticValue: "End-to-End",
    label: "Engineering",
  },
];

export default function HeroStats() {
  const prefersReducedMotion = useReducedMotion();
  const [hasTriggered, setHasTriggered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative z-10 w-full max-w-5xl mx-auto mt-10 sm:mt-14 pt-6 pb-2"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x md:divide-white/[0.08]">
        {statsData.map((stat, idx) => (
          <StatColumn
            key={stat.label}
            stat={stat}
            index={idx}
            trigger={Boolean(hasTriggered || prefersReducedMotion)}
          />
        ))}
      </div>
    </div>
  );
}

function StatColumn({
  stat,
  index,
  trigger,
}: {
  stat: StatItem;
  index: number;
  trigger: boolean;
}) {
  const [value, setValue] = useState(0);
  const Icon = stat.icon;

  useEffect(() => {
    if (!trigger || !stat.target) return;

    const duration = 1200 + index * 100;
    const startTime = performance.now();

    let animId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = stat.target! * eased;

      setValue(current);

      if (progress < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        setValue(stat.target!);
      }
    };

    const timeout = setTimeout(() => {
      animId = requestAnimationFrame(tick);
    }, 150 + index * 80);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(animId);
    };
  }, [trigger, stat.target, index]);

  let displayValue = stat.staticValue || "";
  if (stat.target !== undefined) {
    if (stat.target % 1 !== 0) {
      displayValue = value.toFixed(1) + (stat.suffix || "");
    } else {
      displayValue = Math.round(value).toString() + (stat.suffix || "");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 + index * 0.08 }}
      className="flex flex-col items-center justify-center text-center px-4"
    >
      <div className="flex h-7 w-7 items-center justify-center text-[#22D3EE] mb-2 font-mono">
        <Icon className="h-4 w-4 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
      </div>

      <div className="font-sans text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-[#F8FAFC] tabular-nums">
        {displayValue}
      </div>

      <div className="mt-1 text-xs sm:text-[13px] text-[#94A3B8] font-normal tracking-wide">
        {stat.label}
      </div>
    </motion.div>
  );
}
