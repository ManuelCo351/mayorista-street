"use client";

import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const TICKER_ITEMS = [
  "ENVÍOS GRATIS EN PACKS EMPRENDEDORES",
  "TALLES REALES S AL XXXL Y 38 AL 48",
  "+1.420 REVENDEDORES ACTIVOS EN TODO EL PAÍS",
  "SIN CUIT OBLIGATORIO PARA ARRANCAR",
  "DESPACHO 24 HS A EXPRESOS DESDE FLORES",
  "EFECTIVO EN DEPÓSITO -5% EXTRA",
];

function wrapPercent(min: number, max: number, v: number): number {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export function KineticTicker() {
  const reducedMotion = useSafeReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 380,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 3.2], {
    clamp: false,
  });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reducedMotion) return;
    const vFactor = velocityFactor.get();
    if (vFactor < -0.1) {
      directionRef.current = -1;
    } else if (vFactor > 0.1) {
      directionRef.current = 1;
    }

    const baseSpeed = 1.65; // % per second
    const moveBy = directionRef.current * baseSpeed * (delta / 1000) * (1 + Math.min(3.5, Math.abs(vFactor)));
    baseX.set(wrapPercent(-50, 0, baseX.get() - moveBy));
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <div
      aria-label="Condiciones mayoristas destacadas"
      className="relative overflow-hidden border-b border-[var(--border-line)] bg-[var(--ink-primary)] py-3 text-[var(--bg-surface)]"
    >
      <motion.div
        style={reducedMotion ? undefined : { x }}
        className="flex w-max items-center will-change-transform"
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center">
            {TICKER_ITEMS.map((item) => (
              <span
                key={`${dup}-${item}`}
                className="inline-flex items-center gap-6 px-6 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--bg-panel)] sm:text-xs"
              >
                <span>{item}</span>
                <span className="h-1.5 w-1.5 shrink-0 bg-[var(--accent)]" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
