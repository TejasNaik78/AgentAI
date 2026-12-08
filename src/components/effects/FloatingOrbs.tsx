import { motion } from "framer-motion";

const orbs = [
  {
    size: "h-32 w-32",
    position: "left-[8%] top-[20%]",
    color: "bg-indigo-500/20",
    duration: 8,
    delay: 0,
  },
  {
    size: "h-20 w-20",
    position: "right-[15%] top-[30%]",
    color: "bg-cyan-400/15",
    duration: 10,
    delay: 1,
  },
  {
    size: "h-28 w-28",
    position: "left-[25%] bottom-[15%]",
    color: "bg-purple-500/15",
    duration: 9,
    delay: 2,
  },
  {
    size: "h-16 w-16",
    position: "right-[30%] bottom-[25%]",
    color: "bg-blue-500/15",
    duration: 7,
    delay: 1.5,
  },
];

export default function FloatingOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {orbs.map((orb, index) => (
        <motion.div
          key={index}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -35, 20, 0],
            scale: [1, 1.08, 0.95, 1],
            opacity: [0.4, 0.7, 0.45, 0.4],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`
            absolute
            ${orb.position}
            ${orb.size}
            ${orb.color}
            rounded-full
            blur-2xl
          `}
        />
      ))}

      {/* Small glowing particles */}
      {Array.from({ length: 12 }).map((_, index) => (
        <motion.span
          key={`particle-${index}`}
          animate={{
            y: [0, -20, 0],
            opacity: [0.15, 0.6, 0.15],
          }}
          transition={{
            duration: 3 + (index % 4),
            delay: index * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute h-1 w-1 rounded-full bg-cyan-300 shadow-[0_0_12px_rgba(125,249,255,0.8)]"
          style={{
            left: `${8 + ((index * 17) % 84)}%`,
            top: `${10 + ((index * 23) % 78)}%`,
          }}
        />
      ))}
    </div>
  );
}