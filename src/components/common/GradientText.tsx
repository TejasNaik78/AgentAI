import React from "react";

interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  animated?: boolean;
}

export default function GradientText({
  children,
  className = "",
  animated = false,
}: GradientTextProps) {
  return (
    <span
      className={`
        bg-gradient-to-r
        from-indigo-400
        via-purple-400
        to-cyan-300
        bg-clip-text
        text-transparent
        ${animated ? "animate-gradient bg-[length:200%_auto]" : ""}
        ${className}
      `}
    >
      {children}
    </span>
  );
}