let activeScrollAnimId: number | null = null;

/**
 * Perform a responsive, smooth scroll to a target vertical position in 250-320ms.
 * Avoids native browser smooth-scroll multi-second slowdowns on tall pages.
 */
export function fastScrollTo(targetY: number, duration = 300) {
  if (typeof window === "undefined") return;

  if (activeScrollAnimId !== null) {
    cancelAnimationFrame(activeScrollAnimId);
    activeScrollAnimId = null;
  }

  const startY = window.scrollY;
  const diff = targetY - startY;

  if (Math.abs(diff) < 2) {
    window.scrollTo({ top: targetY, behavior: "auto" });
    return;
  }

  const startTime = performance.now();

  function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  function step(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = easeOutCubic(progress);

    window.scrollTo({ top: startY + diff * ease, behavior: "auto" });

    if (progress < 1) {
      activeScrollAnimId = requestAnimationFrame(step);
    } else {
      activeScrollAnimId = null;
    }
  }

  activeScrollAnimId = requestAnimationFrame(step);
}
