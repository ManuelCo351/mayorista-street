"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Check,
  Eye,
  Package,
  Truck,
  WhatsappLogo,
} from "@phosphor-icons/react";
import {
  CATALOG_PRODUCTS,
  DEMO_WHATSAPP_NUMBER,
  FEATURED_READY_PACKS,
  formatARS,
} from "@/data/catalog";
import type { ReadyPackOffer } from "@/types/wholesale";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const STAGGER_DELAYS = [0, 0.055, 0.095, 0.13];

export function FeaturedPacksSection() {
  const reducedMotion = useSafeReducedMotion();
  const { addMultipleItems, setDrawerOpen, openDetail } = useWholesaleCart();
  const [detailModeById, setDetailModeById] = useState<Record<string, boolean>>({});
  const [addedPackId, setAddedPackId] = useState<string | null>(null);

  const handleAddReadyPack = (pack: ReadyPackOffer) => {
    const entries = pack.items
      .map((entry) => {
        const product = CATALOG_PRODUCTS.find((p) => p.id === entry.productId);
        if (!product) return null;
        const color = product.colors[entry.colorIndex] ?? product.colors[0];
        return {
          product,
          colorName: color.name,
          colorHex: color.hex,
          packType: entry.packType,
          packsCount: entry.packsCount,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);

    addMultipleItems(entries, `${pack.title} sumado (${pack.totalUnits} u. · Envío Gratis)`);
    setAddedPackId(pack.id);
    window.setTimeout(() => {
      setAddedPackId((curr) => (curr === pack.id ? null : curr));
    }, 1200);
    setDrawerOpen(true);
  };

  return (
    <section
      id="packs-estrella"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-surface)] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-6 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
              Lo Más Elegido para Revender
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Packs surtidos listos para colgar en tu perchero desde 8 prendas, con envío gratis a
              todo el país y sin CUIT obligatorio para empezar.
            </p>
          </div>

          <a
            href={`https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
              "Hola! Quiero armar un Pack Emprendedor personalizado ajustando modelos y talles."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 self-start border border-[var(--ink-primary)] bg-[var(--bg-stone)] px-4 text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-surface)] lg:self-auto"
          >
            <WhatsappLogo size={17} weight="fill" className="text-[var(--ok-forest)]" />
            <span>Pedidos personalizados a medida</span>
            <ArrowUpRight size={15} weight="bold" />
          </a>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {FEATURED_READY_PACKS.map((pack, index) => {
            const showDetail = Boolean(detailModeById[pack.id]);
            const profitArs = pack.estimatedRetailArs - pack.packPriceArs;
            const isAdded = addedPackId === pack.id;
            const customMixUrl = `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
              `Hola! Me interesa el "${pack.title}" (${pack.totalUnits} u. - ${formatARS(
                pack.packPriceArs
              )}), ¿podemos ajustar el mix de colores/talles?`
            )}`;

            return (
              <motion.article
                key={pack.id}
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{
                  duration: 0.48,
                  delay: reducedMotion ? 0 : STAGGER_DELAYS[index],
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="group flex flex-col border border-[var(--border-line)] bg-[var(--bg-stone)] transition-colors duration-200 hover:border-[var(--ink-primary)]"
              >
                {/* Contenedor fotográfico de pack con flip Pack/Detalle */}
                <div className="relative aspect-[16/12.5] w-full overflow-hidden border-b border-[var(--border-line)] bg-[#F5F3EE]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={showDetail ? "detail" : "pack"}
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
                      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={showDetail ? pack.detailImage : pack.packImage}
                        alt={`${pack.title} — ${showDetail ? "detalle de prenda" : "pack surtido"}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Badge superior */}
                  <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                    <span className="bg-[var(--ink-primary)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--bg-surface)]">
                      {pack.badge}
                    </span>
                  </div>

                  {/* Toggle rápido Pack / Detalle */}
                  <button
                    type="button"
                    onClick={() =>
                      setDetailModeById((prev) => ({ ...prev, [pack.id]: !prev[pack.id] }))
                    }
                    className="absolute right-3 top-3 inline-flex min-h-11 items-center gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-3 text-[11px] font-semibold text-[var(--ink-primary)] backdrop-blur-sm transition-transform active:scale-[0.97] hover:border-[var(--ink-primary)]"
                    aria-label={`Alternar vista de ${pack.title}`}
                  >
                    <Eye size={14} weight="bold" />
                    <span>{showDetail ? "Ver pack" : "Ver detalle"}</span>
                  </button>

                  {/* Swatches fan-out en hover */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-2.5 py-1.5 backdrop-blur-sm">
                    <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      Surtido
                    </span>
                    <div className="flex items-center -space-x-1 transition-all duration-200 group-hover:space-x-1">
                      {pack.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 border border-black/25 transition-transform duration-200 group-hover:scale-110"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Cuerpo comercial */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                      <span>{pack.totalUnits} prendas cerradas</span>
                      <span>Talles {pack.sizeRange}</span>
                    </div>

                    <h3 className="font-display mt-1.5 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                      <button
                        type="button"
                        onClick={() => openDetail({ kind: "pack", id: pack.id })}
                        className="min-h-11 text-left underline-offset-4 hover:underline"
                      >
                        {pack.title}
                      </button>
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ink-secondary)]">{pack.subtitle}</p>
                  </div>

                  <div className="mt-5 border-t border-[var(--border-line)] pt-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="font-mono tabular-nums">
                        <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                          Precio del pack
                        </span>
                        <span className="text-2xl font-bold text-[var(--ink-primary)]">
                          {formatARS(pack.packPriceArs)}
                        </span>
                      </div>

                      <div className="text-right font-mono tabular-nums">
                        <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                          Ganancia est. reventa
                        </span>
                        <span className="text-sm font-bold text-[var(--ok-forest)]">
                          +{formatARS(profitArs)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--ok-forest)]">
                      <Truck size={15} weight="bold" />
                      <span>Envío GRATIS a todo el país por Correo Argentino</span>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => handleAddReadyPack(pack)}
                        className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 px-4 text-xs font-semibold uppercase tracking-wider transition-all duration-150 active:scale-[0.98] ${
                          isAdded
                            ? "bg-[var(--ok-forest)] text-[#FAF8F5]"
                            : "bg-[var(--accent)] text-[#FAF8F5] hover:bg-[var(--accent-hover)]"
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check size={16} weight="bold" />
                            <span>Pack cargado</span>
                          </>
                        ) : (
                          <>
                            <Package size={16} weight="bold" />
                            <span>Sumar pack ({pack.totalUnits} u.)</span>
                          </>
                        )}
                      </button>

                      <a
                        href={customMixUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center justify-center gap-1.5 border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--ink-primary)] hover:text-[var(--bg-surface)]"
                      >
                        <WhatsappLogo size={16} weight="fill" />
                        <span>Ajustar mix</span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
