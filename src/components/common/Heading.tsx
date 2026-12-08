import React from "react";

interface HeadingProps {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "h4";
  className?: string;
  gradient?: boolean;
  center?: boolean;
}

export default function Heading({
  children,
  as = "h2",
  className = "",
  gradient = false,
  center = false,
}: HeadingProps) {
  const Tag = as;

  const sizes = {
    h1: "text-4xl sm:text-5xl lg:text-7xl",
    h2: "text-3xl sm:text-4xl lg:text-5xl",
    h3: "text-2xl sm:text-3xl",
    h4: "text-xl sm:text-2xl",
  };

  return (
    <Tag
      className={`
        font-semibold
        tracking-tight
        leading-[1.05]
        ${sizes[as]}
        ${
          gradient
            ? "bg-gradient-to-r from-white via-indigo-200 to-cyan-300 bg-clip-text text-transparent"
            : "text-white"
        }
        ${center ? "mx-auto text-center" : ""}
        ${className}
      `}
    >
      {children}
    </Tag>
  );
}