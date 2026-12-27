"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ShoppingBagOpen } from "@phosphor-icons/react";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { formatARS } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

export function FloatingOrderDock() {
  const reducedMotion = useSafeReducedMotion();
  const {
    totalGarments,
    finalTotalArs,
    drawerOpen,
    setDrawerOpen,
    meetsWholesaleMin,
    minProgressPercent,
    volumeDiscountRate,
  } = useWholesaleCart();

  const shouldShow = totalGarments > 0 && !drawerOpen;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.96 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 sm:bottom-5"
        >
          <div className="border border-[var(--ink-primary)] bg-[var(--ink-primary)] p-2.5 text-[var(--bg-surface)] shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1 pl-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs font-bold text-[var(--bg-surface)]">
                    {totalGarments} u. · {formatARS(finalTotalArs)}
                  </span>
                  {volumeDiscountRate > 0 && (
                    <span className="bg-[var(--ok-forest)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#FAF8F5]">
                      -{Math.round(volumeDiscountRate * 100)}%
                    </span>
                  )}
                </div>
                <div className="mt-1.5 h-1 w-full overflow-hidden bg-white/15">
                  <div
                    className={`h-full transition-all duration-300 ${
                      meetsWholesaleMin ? "bg-[#7AD0A1]" : "bg-[var(--accent)]"
                    }`}
                    style={{ width: `${minProgressPercent}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 bg-[var(--accent)] px-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] transition-transform active:scale-[0.97] hover:bg-[var(--accent-hover)]"
              >
                <ShoppingBagOpen size={15} weight="bold" />
                <span>Ver remito</span>
                <ArrowRight size={14} weight="bold" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
