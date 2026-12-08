export default function Grid() {
  return (
    <div
      className="
        pointer-events-none
        absolute
        inset-0
        overflow-hidden
        opacity-[0.045]
      "
    >
      {/* Perspective grid */}
      <div
        className="
          absolute
          left-1/2
          top-1/2
          h-[120%]
          w-[160%]
          -translate-x-1/2
          -translate-y-1/2
          [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)]
          [background-size:72px_72px]
          [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]
          [transform:perspective(700px)_rotateX(60deg)_scale(1.5)]
        "
      />

      {/* Center glow */}
      <div
        className="
          absolute
          left-1/2
          top-1/2
          h-96
          w-96
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-indigo-500/10
          blur-[100px]
        "
      />
    </div>
  );
}