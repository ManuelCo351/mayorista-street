"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle,
  Minus,
  Package,
  Plus,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import {
  CATALOG_PRODUCTS,
  COMBO_PRESETS,
  FREE_DISPATCH_ARS,
  formatARS,
  getVolumeDiscountRate,
} from "@/data/catalog";
import type { ComboLineAllocation } from "@/types/wholesale";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const COMBO_LINES: {
  key: keyof ComboLineAllocation;
  label: string;
  productId: string;
  note: string;
}[] = [
  {
    key: "remerasCurves",
    label: "Remeras Heavyweight 280 GSM",
    productId: "remera-boxy-280",
    note: "Curva S–XL (4 u.) · Alta rotación de mostrador",
  },
  {
    key: "buzosCurves",
    label: "Buzos Hoodie Boxy 480 GSM",
    productId: "hoodie-boxy-480",
    note: "Curva S–XL (4 u.) · Ticket medio fuerte",
  },
  {
    key: "pantalonesCurves",
    label: "Pantalones Cargo Parachute",
    productId: "cargo-parachute-ripstop",
    note: "Curva S–XL (4 u.) · Base inferior streetwear",
  },
  {
    key: "outerwearSetsCurves",
    label: "Camperas / Conjuntos 2 pzas",
    productId: "conjunto-fleece-cargo",
    note: "Curva S–XL (4 u.) · Margen alto de vidriera",
  },
];

export function ComboBuilderSection() {
  const reducedMotion = useSafeReducedMotion();
  const { addMultipleItems, setDrawerOpen } = useWholesaleCart();

  const [activePresetId, setActivePresetId] = useState<"inicial" | "intermedio" | "local" | "custom">(
    "intermedio"
  );
  const [allocation, setAllocation] = useState<ComboLineAllocation>(COMBO_PRESETS[1].allocation);

  const selectPreset = (presetId: "inicial" | "intermedio" | "local") => {
    const found = COMBO_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setActivePresetId(presetId);
    setAllocation({ ...found.allocation });
  };

  const adjustLine = (key: keyof ComboLineAllocation, delta: number) => {
    setActivePresetId("custom");
    setAllocation((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(12, prev[key] + delta)),
    }));
  };

  const summary = useMemo(() => {
    let totalCurves = 0;
    let subtotalListArs = 0;
    let estimatedRetailArs = 0;

    const resolvedLines = COMBO_LINES.map((line) => {
      const product =
        CATALOG_PRODUCTS.find((p) => p.id === line.productId) ?? CATALOG_PRODUCTS[0];
      const curves = allocation[line.key];
      const units = curves * 4;
      const lineCost = units * product.unitPriceArs;
      const lineRetail = units * product.suggestedRetailArs;
      totalCurves += curves;
      subtotalListArs += lineCost;
      estimatedRetailArs += lineRetail;

      return {
        ...line,
        product,
        curves,
        units,
        lineCost,
      };
    });

    const totalGarments = totalCurves * 4;
    const discountRate = getVolumeDiscountRate(totalGarments);
    const discountArs = Math.round(subtotalListArs * discountRate);
    const finalTotalArs = Math.max(0, subtotalListArs - discountArs);
    const estimatedProfitArs = Math.max(0, estimatedRetailArs - finalTotalArs);

    return {
      resolvedLines,
      totalCurves,
      totalGarments,
      subtotalListArs,
      discountRate,
      discountArs,
      finalTotalArs,
      estimatedRetailArs,
      estimatedProfitArs,
      qualifiesFreeDispatch: finalTotalArs >= FREE_DISPATCH_ARS,
    };
  }, [allocation]);

  const handleLoadCombo = () => {
    const entries = summary.resolvedLines
      .filter((line) => line.curves > 0)
      .map((line) => ({
        product: line.product,
        colorName: line.product.colors[0].name,
        colorHex: line.product.colors[0].hex,
        packType: "curva" as const,
        packsCount: line.curves,
      }));

    if (entries.length === 0) return;

    addMultipleItems(
      entries,
      `Combo cargado: ${summary.totalGarments} prendas (${Math.round(
        summary.discountRate * 100
      )}% dto. volumen)`
    );
    setDrawerOpen(true);
  };

  return (
    <section
      id="combos"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-surface)] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-6 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
              Armador de Combo Emprendedor
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Elegí un nivel de inversión listo o ajustá curvas por categoría. El descuento por
              volumen se aplica automáticamente al superar 12, 24 o 48 prendas.
            </p>
          </div>

          {/* Escala de descuentos por volumen */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {[
              { min: 12, label: "12+ u.", pct: "-5%" },
              { min: 24, label: "24+ u.", pct: "-10%" },
              { min: 48, label: "48+ u.", pct: "-15%" },
            ].map((tier) => {
              const reached = summary.totalGarments >= tier.min;
              return (
                <span
                  key={tier.min}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 tabular-nums ${
                    reached
                      ? "border-[var(--ok-forest)] bg-[var(--ok-soft)] font-semibold text-[var(--ok-forest)]"
                      : "border-[var(--border-line)] bg-[var(--bg-stone)] text-[var(--ink-muted)]"
                  }`}
                >
                  <span>{tier.label}</span>
                  <span>{tier.pct}</span>
                </span>
              );
            })}
          </div>
        </motion.div>

        {/* Presets con layoutId */}
        <div
          role="tablist"
          aria-label="Niveles de combo emprendedor"
          className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {COMBO_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => selectPreset(preset.id as "inicial" | "intermedio" | "local")}
                className={`relative min-h-[72px] border p-4 text-left transition-colors ${
                  active
                    ? "border-[var(--ink-primary)] text-[var(--bg-surface)]"
                    : "border-[var(--border-line)] bg-[var(--bg-stone)] text-[var(--ink-primary)] hover:border-[var(--ink-secondary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="combo-tier-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 bg-[var(--ink-primary)]"
                  />
                )}
                <span className="font-display relative z-10 block text-base font-bold">
                  {preset.label}
                </span>
                <span
                  className={`relative z-10 mt-1 block text-xs ${
                    active ? "text-[var(--bg-panel)]" : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {preset.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* Layout 2 columnas asimétricas: 7 cols controles + 5 cols liquidación */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border border-[var(--border-line)] bg-[var(--bg-stone)] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--border-line)] px-4 py-3 sm:px-5">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                <SlidersHorizontal size={16} weight="bold" />
                Ajuste a medida por línea (curvas S–XL)
              </span>
              {activePresetId === "custom" && (
                <span className="font-mono text-[11px] font-semibold uppercase text-[var(--accent)]">
                  Armado a medida
                </span>
              )}
            </div>

            <div className="divide-y divide-[var(--border-line)]">
              {summary.resolvedLines.map((line) => (
                <div
                  key={line.key}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {line.product.sku}
                      </span>
                      <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                        {line.label}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{line.note}</p>
                    <p className="font-mono tabular-nums mt-1 text-xs text-[var(--ink-muted)]">
                      {formatARS(line.product.unitPriceArs)} c/u · Curva x4:{" "}
                      <strong className="text-[var(--ink-primary)]">
                        {formatARS(line.product.unitPriceArs * 4)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right font-mono tabular-nums">
                      <span className="block text-xs font-semibold text-[var(--ink-primary)]">
                        {line.units} prendas
                      </span>
                      <span className="block text-[11px] text-[var(--ink-secondary)]">
                        {formatARS(line.lineCost)}
                      </span>
                    </div>

                    <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-surface)]">
                      <button
                        type="button"
                        onClick={() => adjustLine(line.key, -1)}
                        aria-label={`Restar una curva de ${line.label}`}
                        className="inline-flex h-11 w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-panel)]"
                      >
                        <Minus size={14} weight="bold" />
                      </button>
                      <span className="font-mono tabular-nums w-9 text-center text-sm font-bold">
                        {line.curves}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustLine(line.key, 1)}
                        aria-label={`Sumar una curva de ${line.label}`}
                        className="inline-flex h-11 w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-panel)]"
                      >
                        <Plus size={14} weight="bold" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Panel de liquidación del combo */}
          <div className="flex flex-col justify-between border border-[var(--ink-primary)] bg-[var(--bg-stone)] p-5 sm:p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--border-line)] pb-3">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
                  Liquidación del Combo
                </span>
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)]">
                  {summary.totalCurves} curvas · {summary.totalGarments} prendas
                </span>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)] p-3 text-center font-mono tabular-nums">
                {["S", "M", "L", "XL"].map((size) => (
                  <div key={size}>
                    <span className="block text-[10px] text-[var(--ink-muted)]">Talle {size}</span>
                    <span className="text-sm font-bold text-[var(--ink-primary)]">
                      {summary.totalCurves} u.
                    </span>
                  </div>
                ))}
              </div>

              <dl className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--ink-secondary)]">Subtotal de lista</dt>
                  <dd className="font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                    {formatARS(summary.subtotalListArs)}
                  </dd>
                </div>

                <div className="flex items-center justify-between">
                  <dt className="text-[var(--ink-secondary)]">
                    Descuento volumen ({Math.round(summary.discountRate * 100)}%)
                  </dt>
                  <dd className="font-mono tabular-nums font-semibold text-[var(--ok-forest)]">
                    - {formatARS(summary.discountArs)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between border-t border-[var(--border-line)] pt-3">
                  <dt className="font-display text-base font-bold text-[var(--ink-primary)]">
                    Total inversión combo
                  </dt>
                  <dd className="font-mono tabular-nums text-2xl font-bold text-[var(--ink-primary)]">
                    {formatARS(summary.finalTotalArs)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 border border-[var(--border-line)] bg-[var(--bg-surface)] p-3.5 font-mono tabular-nums text-xs">
                <div className="flex items-center justify-between text-[var(--ink-secondary)]">
                  <span>Venta estimada en local:</span>
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {formatARS(summary.estimatedRetailArs)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[var(--ok-forest)]">
                  <span>Ganancia bruta proyectada:</span>
                  <span className="font-bold">+{formatARS(summary.estimatedProfitArs)}</span>
                </div>
              </div>

              {summary.qualifiesFreeDispatch && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ok-forest)]">
                  <CheckCircle size={15} weight="fill" />
                  Incluye flete bonificado hasta expreso en CABA.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLoadCombo}
              disabled={summary.totalGarments === 0}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#FAF8F5] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Package size={18} weight="bold" />
              <span>Cargar combo al pedido ({summary.totalGarments} u.)</span>
              <ArrowRight size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
