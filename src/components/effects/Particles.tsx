import { motion } from "framer-motion";

const particles = Array.from({ length: 32 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  top: `${(index * 61) % 100}%`,
  size: index % 5 === 0 ? "h-1.5 w-1.5" : "h-1 w-1",
  duration: 5 + (index % 6),
  delay: (index % 8) * 0.4,
}));

export default function Particles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          initial={{
            opacity: 0,
            scale: 0.5,
          }}
          animate={{
            opacity: [0, 0.35, 0],
            scale: [0.5, 1, 0.6],
            y: [0, -25, -50],
            x: [0, particle.id % 2 === 0 ? 12 : -12, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`
            absolute
            ${particle.size}
            rounded-full
            bg-cyan-300
            shadow-[0_0_10px_rgba(125,249,255,0.7)]
          `}
          style={{
            left: particle.left,
            top: particle.top,
          }}
        />
      ))}
    </div>
  );
}