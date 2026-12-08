import React from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const variants: Record<BadgeVariant, string> = {
  default:
    "border-white/10 bg-white/5 text-white/70",
  success:
    "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  warning:
    "border-amber-400/20 bg-amber-400/10 text-amber-300",
  danger:
    "border-red-400/20 bg-red-400/10 text-red-300",
  info:
    "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
};

const dotColors: Record<BadgeVariant, string> = {
  default: "bg-white/50",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  danger: "bg-red-400",
  info: "bg-cyan-400",
};

export default function Badge({
  children,
  variant = "default",
  className = "",
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-2
        rounded-full
        border
        px-3 py-1
        text-xs font-medium
        backdrop-blur-md
        transition-all duration-300
        hover:bg-white/10
        ${variants[variant]}
        ${className}
      `}
    >
      {dot && (
        <span
          className={`
            h-1.5 w-1.5 rounded-full
            ${dotColors[variant]}
            shadow-[0_0_8px_currentColor]
          `}
        />
      )}

      {children}
    </span>
  );
}