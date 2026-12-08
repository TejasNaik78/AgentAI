import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect } from "react";

export default function CursorGlow() {
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  const springX = useSpring(mouseX, {
    stiffness: 180,
    damping: 28,
    mass: 0.5,
  });

  const springY = useSpring(mouseY, {
    stiffness: 180,
    damping: 28,
    mass: 0.5,
  });

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [mouseX, mouseY]);

  return (
    <motion.div
      aria-hidden="true"
      className="
        pointer-events-none
        fixed
        left-0
        top-0
        z-[50]
        hidden
        h-64
        w-64
        -translate-x-1/2
        -translate-y-1/2
        rounded-full
        bg-indigo-500/10
        blur-[80px]
        lg:block
      "
      style={{
        x: springX,
        y: springY,
      }}
    />
  );
}