"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Hydration-safe wrapper around Motion's useReducedMotion().
 * Returns false on SSR and first client pass to prevent React hydration mismatch (#418),
 * then syncs with the OS prefers-reduced-motion media query after mount.
 */
export function useSafeReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? Boolean(prefersReduced) : false;
}
