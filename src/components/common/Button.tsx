import React from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  className?: string;
  onClick?: () => void;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  type = "button",
  disabled = false,
  loading = false,
  fullWidth = false,
  className = "",
  onClick,
}) => {
  const variants = {
    primary: `
      bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500
      text-white
      border border-white/10
      shadow-lg shadow-indigo-500/20
      hover:shadow-xl hover:shadow-indigo-500/30
    `,

    secondary: `
      bg-white/[0.06]
      text-white
      border border-white/10
      backdrop-blur-xl
      hover:bg-white/[0.1]
      hover:border-white/20
    `,

    ghost: `
      bg-transparent
      text-gray-300
      border border-transparent
      hover:bg-white/[0.06]
      hover:text-white
    `,

    danger: `
      bg-red-500/10
      text-red-400
      border border-red-500/20
      hover:bg-red-500/20
    `,
  };

  const sizes = {
    sm: "h-9 px-4 text-sm rounded-lg",
    md: "h-11 px-5 text-sm rounded-xl",
    lg: "h-13 px-7 text-base rounded-xl",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      whileHover={!disabled && !loading ? { y: -2, scale: 1.01 } : undefined}
      whileTap={!disabled && !loading ? { scale: 0.97 } : undefined}
      transition={{
        type: "spring",
        stiffness: 400,
        damping: 20,
      }}
      className={`
        relative
        inline-flex
        items-center
        justify-center
        gap-2
        overflow-hidden
        font-medium
        whitespace-nowrap
        transition-all
        duration-300
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-indigo-400/60
        disabled:pointer-events-none
        disabled:opacity-50
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
    >
      {/* Hover light */}
      <span
        className="
          pointer-events-none
          absolute
          inset-0
          -translate-x-full
          bg-gradient-to-r
          from-transparent
          via-white/10
          to-transparent
          transition-transform
          duration-700
          group-hover:translate-x-full
        "
      />

      {/* Content */}
      <span className="relative z-10 flex items-center gap-2">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}

        {children}
      </span>
    </motion.button>
  );
};

export default Button;