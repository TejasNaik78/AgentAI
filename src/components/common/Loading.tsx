
import Loader from "./Loader";

interface LoadingProps {
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

export default function Loading({
  text = "Loading...",
  fullScreen = false,
  className = "",
}: LoadingProps) {
  return (
    <div
      className={`
        flex
        items-center
        justify-center
        bg-[#050816]
        ${fullScreen ? "min-h-screen" : "min-h-[300px]"}
        ${className}
      `}
    >
      <div className="relative flex flex-col items-center gap-5">
        {/* Ambient glow */}
        <div
          className="
            pointer-events-none
            absolute
            h-24
            w-24
            rounded-full
            bg-indigo-500/20
            blur-3xl
          "
        />

        {/* Loader */}
        <div className="relative">
          <Loader size="lg" />
        </div>

        {/* Loading text */}
        <div className="text-center">
          <p className="text-sm font-medium text-white/70">
            {text}
          </p>

          <p className="mt-1 text-xs text-white/30">
            Solaraith AI is processing
          </p>
        </div>
      </div>
    </div>
  );
}