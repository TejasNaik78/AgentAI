import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface LogoProps {
  compact?: boolean;
}

export default function Logo({ compact = false }: LogoProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="group flex items-center gap-2.5"
    >
      {/* Logo Icon */}
      <div className="relative flex h-9 w-9 items-center justify-center">
        {/* Animated Glow */}
        <motion.div
          animate={{
            rotate: [0, 180, 360],
            scale: [1, 1.08, 1],
          }}
          transition={{
            rotate: {
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
          className="
            absolute
            inset-0
            rounded-xl
            bg-gradient-to-br
            from-indigo-500
            via-purple-500
            to-cyan-400
            opacity-80
            blur-[7px]
          "
        />

        {/* Logo Container */}
        <div
          className="
            relative
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            border
            border-[var(--border)]
            bg-[var(--surface-solid)]
            shadow-[inset_0_1px_0_var(--border-strong)]
            backdrop-blur-xl
            transition-all
            duration-300
            group-hover:border-indigo-400/30
          "
        >
          <Sparkles
            className="
              h-4
              w-4
              text-cyan-500
              transition-colors
              duration-300
              dark:text-cyan-200
              group-hover:text-indigo-500
              dark:group-hover:text-white
            "
          />
        </div>
      </div>

      {/* Brand Name */}
      {!compact && (
        <span
          className="
            text-lg
            font-semibold
            tracking-tight
            text-[var(--foreground)]
            transition-colors
            duration-300
          "
        >
          Solaraith
        </span>
      )}
    </motion.div>
  );
}