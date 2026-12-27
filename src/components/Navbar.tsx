"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle, Package, ShoppingBagOpen, Truck } from "@phosphor-icons/react";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { formatARS } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const NAV_LINKS = [
  { href: "#packs-estrella", label: "Packs Envío Gratis" },
  { href: "#catalogo", label: "Catálogo Curvas" },
  { href: "#combos", label: "Armador Combo" },
  { href: "#calculadora", label: "Calculadora" },
  { href: "#referencias", label: "Referencias" },
  { href: "#despacho", label: "Despacho" },
];

export function Navbar() {
  const { totalGarments, finalTotalArs, setDrawerOpen, toast } = useWholesaleCart();
  const reducedMotion = useSafeReducedMotion();

  return (
    <>
      <div className="border-b border-[var(--border-line)] bg-[var(--ink-primary)] text-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[11px] tracking-wide sm:px-6">
          <div className="flex items-center gap-2 font-mono uppercase">
            <Package size={14} weight="bold" className="shrink-0 text-[var(--accent)]" />
            <span>Depósito Flores: Aranguren 2940, CABA</span>
          </div>
          <div className="hidden items-center gap-5 font-mono uppercase text-[var(--bg-panel)] md:flex">
            <span>Sin CUIT obligatorio · Efectivo -5%</span>
            <span className="inline-flex items-center gap-1.5 text-[var(--bg-surface)]">
              <Truck size={14} weight="bold" className="text-[var(--accent)]" />
              Envíos GRATIS en Packs a todo el país
            </span>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--border-line)] bg-[var(--bg-stone)]/92 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-[1400px] items-center justify-between gap-2 px-4 py-2 sm:min-h-[72px] sm:gap-3 sm:px-6">
          <a
            href="#inicio"
            className="flex min-h-11 min-w-0 items-center gap-2 text-[var(--ink-primary)] focus-visible:outline-none sm:gap-2.5"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--ink-primary)] bg-[var(--ink-primary)] font-mono text-[11px] font-semibold tracking-tighter text-[var(--bg-surface)] sm:h-9 sm:w-9 sm:text-xs">
              A29
            </span>
            <div className="min-w-0 leading-none">
              <span className="font-display block truncate text-sm font-bold tracking-tight sm:text-lg">
                ARANGUREN 2940
              </span>
              <span className="font-mono block truncate text-[9px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] sm:text-[10px]">
                Mayorista Streetwear
              </span>
            </div>
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-0.5 xl:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center px-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <motion.button
            key={totalGarments}
            initial={reducedMotion ? false : { scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="group inline-flex min-h-11 shrink-0 items-center gap-2 border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-3 py-1.5 text-left text-[var(--bg-surface)] transition-transform duration-150 active:scale-[0.98] hover:border-[var(--accent)] hover:bg-[var(--accent)] sm:gap-2.5 sm:px-4 sm:py-2"
            aria-label={`Abrir pedido mayorista. ${totalGarments} prendas, total ${formatARS(finalTotalArs)}`}
          >
            <ShoppingBagOpen size={17} weight="bold" className="shrink-0" />
            <div className="leading-tight">
              <span className="block text-[10px] font-medium uppercase tracking-wider text-[var(--bg-panel)] sm:text-[11px]">
                Pedido
              </span>
              <span className="font-mono tabular-nums block whitespace-nowrap text-[11px] font-semibold sm:text-sm">
                {totalGarments} u. · {formatARS(finalTotalArs)}
              </span>
            </div>
          </motion.button>
        </div>
      </header>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="fixed bottom-20 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-2.5 border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-4 py-3 text-sm text-[var(--bg-surface)] shadow-lg sm:bottom-24 sm:right-6"
          >
            <CheckCircle size={18} weight="fill" className="shrink-0 text-[#7AD0A1]" />
            <span className="font-mono text-xs sm:text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
