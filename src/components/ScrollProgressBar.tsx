"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    mass: 0.25,
  });
  const reducedMotion = useSafeReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-[var(--border-line)]/50"
    >
      <motion.div
        className="h-full w-full origin-left bg-[var(--accent)]"
        style={{ scaleX: reducedMotion ? scrollYProgress : scaleX }}
      />
    </div>
  );
}
