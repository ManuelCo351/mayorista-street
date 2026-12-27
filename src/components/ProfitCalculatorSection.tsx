"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Calculator, TrendUp } from "@phosphor-icons/react";
import { formatARS, getVolumeDiscountRate } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const TICKET_PROFILES = [
  { id: "liviano", label: "Remeras / Acc.", avgCostArs: 13_800 },
  { id: "mixto", label: "Mixto Completo", avgCostArs: 25_400 },
  { id: "pesado", label: "Buzos / Camperas", avgCostArs: 36_900 },
] as const;

export function ProfitCalculatorSection() {
  const reducedMotion = useSafeReducedMotion();
  const [garmentsCount, setGarmentsCount] = useState(32);
  const [marginPercent, setMarginPercent] = useState(125);
  const [profileId, setProfileId] = useState<(typeof TICKET_PROFILES)[number]["id"]>("mixto");

  const activeProfile =
    TICKET_PROFILES.find((p) => p.id === profileId) ?? TICKET_PROFILES[1];

  const calc = useMemo(() => {
    const volumeDiscount = getVolumeDiscountRate(garmentsCount);
    const effectiveUnitCost = Math.round(activeProfile.avgCostArs * (1 - volumeDiscount));
    const wholesaleCost = effectiveUnitCost * garmentsCount;
    const retailUnitPrice = Math.round((effectiveUnitCost * (1 + marginPercent / 100)) / 100) * 100;
    const estimatedRevenue = retailUnitPrice * garmentsCount;
    const netProfit = estimatedRevenue - wholesaleCost;
    const profitPerGarment = retailUnitPrice - effectiveUnitCost;
    const breakEvenUnits = Math.ceil(wholesaleCost / retailUnitPrice);

    return {
      volumeDiscount,
      effectiveUnitCost,
      wholesaleCost,
      retailUnitPrice,
      estimatedRevenue,
      netProfit,
      profitPerGarment,
      breakEvenUnits,
    };
  }, [garmentsCount, marginPercent, activeProfile.avgCostArs]);

  return (
    <section
      id="calculadora"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-stone)] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="border-b border-[var(--border-line)] pb-6"
        >
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
            Calculadora de Ganancia del Revendedor
          </h2>
          <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Proyectá tu costo real con descuento por volumen, tu precio de vidriera y cuántas
            prendas necesitás vender para recuperar el 100% de la inversión.
          </p>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controles */}
          <div className="space-y-6 border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-6">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                1. Mix de prendas del pedido
              </span>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {TICKET_PROFILES.map((profile) => {
                  const active = profile.id === profileId;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => setProfileId(profile.id)}
                      aria-pressed={active}
                      className={`flex min-h-12 flex-col justify-center border px-3 py-2 text-left transition-colors ${
                        active
                          ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                          : "border-[var(--border-line)] bg-[var(--bg-stone)] text-[var(--ink-primary)] hover:border-[var(--ink-secondary)]"
                      }`}
                    >
                      <span className="text-xs font-semibold">{profile.label}</span>
                      <span className="font-mono tabular-nums text-[11px] opacity-80">
                        ~{formatARS(profile.avgCostArs)} base
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="calc-garments"
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  2. Cantidad de prendas
                </label>
                <span className="font-mono tabular-nums text-lg font-bold text-[var(--ink-primary)]">
                  {garmentsCount} u. ({garmentsCount / 4} curvas)
                </span>
              </div>
              <input
                id="calc-garments"
                type="range"
                min={12}
                max={120}
                step={4}
                value={garmentsCount}
                onChange={(e) => setGarmentsCount(Number(e.target.value))}
                className="wholesale-range mt-1"
              />
              <div className="flex justify-between font-mono tabular-nums text-[11px] text-[var(--ink-muted)]">
                <span>12 u. (-5%)</span>
                <span>24 u. (-10%)</span>
                <span>48+ u. (-15%)</span>
                <span>120 u.</span>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="calc-margin"
                  className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  3. Margen de reventa / marcación
                </label>
                <span className="font-mono tabular-nums text-lg font-bold text-[var(--accent)]">
                  +{marginPercent}%
                </span>
              </div>
              <input
                id="calc-margin"
                type="range"
                min={80}
                max={200}
                step={5}
                value={marginPercent}
                onChange={(e) => setMarginPercent(Number(e.target.value))}
                className="wholesale-range mt-1"
              />
              <div className="flex justify-between font-mono tabular-nums text-[11px] text-[var(--ink-muted)]">
                <span>80% (Rotación)</span>
                <span>125% (Local estándar)</span>
                <span>200% (Boutique / Cuotas)</span>
              </div>
            </div>
          </div>

          {/* Tablero de resultados financieros */}
          <div className="flex flex-col justify-between border border-[var(--ink-primary)] bg-[var(--ink-primary)] p-5 text-[var(--bg-surface)] sm:p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--bg-panel)]">
                  <Calculator size={16} weight="bold" />
                  Proyección financiera B2B
                </span>
                <span className="bg-[var(--accent)] px-2.5 py-1 font-mono tabular-nums text-[11px] font-semibold text-[#FAF8F5]">
                  Dto. volumen -{Math.round(calc.volumeDiscount * 100)}%
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="border border-white/15 bg-white/[0.04] p-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C6C1B8]">
                    Costo mayorista total
                  </span>
                  <p className="font-mono tabular-nums mt-1.5 text-2xl font-bold text-[var(--bg-surface)]">
                    {formatARS(calc.wholesaleCost)}
                  </p>
                  <span className="font-mono tabular-nums mt-1 block text-xs text-[#C6C1B8]">
                    {formatARS(calc.effectiveUnitCost)} por prenda
                  </span>
                </div>

                <div className="border border-white/15 bg-white/[0.04] p-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C6C1B8]">
                    Venta estimada total
                  </span>
                  <p className="font-mono tabular-nums mt-1.5 text-2xl font-bold text-[var(--bg-surface)]">
                    {formatARS(calc.estimatedRevenue)}
                  </p>
                  <span className="font-mono tabular-nums mt-1 block text-xs text-[#C6C1B8]">
                    {formatARS(calc.retailUnitPrice)} precio vidriera
                  </span>
                </div>
              </div>

              <div className="mt-4 border border-[#7AD0A1]/35 bg-[#24543B]/35 p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#C4F0D7]">
                    <TrendUp size={16} weight="bold" />
                    Ganancia neta estimada
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#C4F0D7]">
                    +{formatARS(calc.profitPerGarment)} limpios / prenda
                  </span>
                </div>
                <p className="font-mono tabular-nums mt-2 text-3xl font-bold tracking-tight text-[#FAF8F5] sm:text-4xl">
                  {formatARS(calc.netProfit)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-white/15 pt-4 text-xs leading-relaxed text-[#D8D3CA]">
              <strong className="font-mono tabular-nums text-[#FAF8F5]">
                Punto de equilibrio: {calc.breakEvenUnits} de {garmentsCount} prendas.
              </strong>{" "}
              Vendiendo las primeras {calc.breakEvenUnits} unidades recuperás el 100% del capital
              invertido; las {garmentsCount - calc.breakEvenUnits} restantes quedan como ganancia
              pura en caja.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
