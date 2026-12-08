import { motion } from "framer-motion";

export default function Aurora() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={{
          x: [0, 120, -80, 0],
          y: [0, -60, 80, 0],
          rotate: [0, 8, -8, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          -left-40
          top-10
          h-[32rem]
          w-[32rem]
          rounded-full
          bg-indigo-500/20
          blur-[140px]
        "
      />

      <motion.div
        animate={{
          x: [0, -100, 70, 0],
          y: [0, 80, -50, 0],
          rotate: [0, -10, 10, 0],
          scale: [1, 0.9, 1.15, 1],
        }}
        transition={{
          duration: 24,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          -right-40
          top-20
          h-[30rem]
          w-[30rem]
          rounded-full
          bg-purple-500/20
          blur-[140px]
        "
      />

      <motion.div
        animate={{
          x: [-50, 80, -30, -50],
          opacity: [0.08, 0.2, 0.1, 0.08],
          scaleX: [1, 1.2, 0.9, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          bottom-[-16rem]
          left-1/2
          h-[30rem]
          w-[40rem]
          -translate-x-1/2
          rounded-full
          bg-cyan-400/15
          blur-[150px]
        "
      />

      {/* Soft center light */}
      <motion.div
        animate={{
          opacity: [0.05, 0.12, 0.05],
          scale: [0.95, 1.08, 0.95],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="
          absolute
          left-1/2
          top-1/2
          h-[24rem]
          w-[24rem]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-blue-500/10
          blur-[120px]
        "
      />
    </div>
  );
}