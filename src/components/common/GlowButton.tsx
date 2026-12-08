import React from "react";
import { motion } from "framer-motion";

interface GlowButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

export default function GlowButton({
  children,
  className = "",
  onClick,
  disabled = false,
  type = "button",
}: GlowButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={
        !disabled
          ? {
              y: -3,
              scale: 1.02,
            }
          : undefined
      }
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 20,
      }}
      className={`
        group
        relative
        inline-flex
        items-center
        justify-center
        overflow-hidden
        rounded-xl
        border border-indigo-400/30
        bg-gradient-to-r
        from-indigo-600
        via-purple-600
        to-blue-600
        px-6
        py-3
        text-sm
        font-semibold
        text-white
        shadow-[0_0_30px_rgba(99,102,241,0.25)]
        transition-all
        duration-300
        hover:border-cyan-300/40
        hover:shadow-[0_0_45px_rgba(99,102,241,0.45)]
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-cyan-400/60
        disabled:pointer-events-none
        disabled:opacity-50
        ${className}
      `}
    >
      {/* Animated glow */}
      <span
        className="
          pointer-events-none
          absolute
          -inset-10
          bg-gradient-to-r
          from-cyan-400/0
          via-white/20
          to-purple-400/0
          opacity-0
          blur-xl
          transition-opacity
          duration-500
          group-hover:opacity-100
        "
      />

      {/* Shimmer */}
      <span
        className="
          pointer-events-none
          absolute
          inset-0
          -translate-x-full
          bg-gradient-to-r
          from-transparent
          via-white/15
          to-transparent
          transition-transform
          duration-700
          group-hover:translate-x-full
        "
      />

      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}