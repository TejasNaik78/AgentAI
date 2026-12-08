
interface LoaderProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  className?: string;
}

export default function Loader({
  size = "md",
  text,
  className = "",
}: LoaderProps) {
  const sizes = {
    sm: "h-4 w-4 border-2",
    md: "h-6 w-6 border-2",
    lg: "h-9 w-9 border-[3px]",
  };

  return (
    <div
      className={`inline-flex items-center justify-center gap-3 ${className}`}
      role="status"
      aria-label={text || "Loading"}
    >
      <div
        className={`
          ${sizes[size]}
          animate-spin
          rounded-full
          border-white/10
          border-t-indigo-400
          border-r-cyan-400
        `}
      />

      {text && (
        <span className="text-sm text-white/50">
          {text}
        </span>
      )}
    </div>
  );
}