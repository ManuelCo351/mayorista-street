"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle,
  Clock,
  MapPin,
  Package,
  Stack,
  Truck,
} from "@phosphor-icons/react";
import { CATALOG_PRODUCTS, FREE_DISPATCH_ARS, WHOLESALE_MIN_ARS, formatARS } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";
import { useWholesaleCart } from "@/context/WholesaleCartContext";

const HERO_SPOTLIGHT_IDS = [
  "conjunto-media-estacion",
  "hoodie-boxy-480",
  "puffer-cropped-ripstop",
];

function AnimatedNumber({
  target,
  prefix = "",
  suffix = "",
  reducedMotion,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  reducedMotion: boolean;
}) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (reducedMotion) {
      setDisplay(target);
      return;
    }
    let frameId = 0;
    const duration = 850;
    const start = performance.now();
    const from = Math.round(target * 0.55);

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // easeOutExpo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(from + (target - from) * eased));
      if (t < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, reducedMotion]);

  return (
    <span className="font-mono tabular-nums">
      {prefix}
      {display.toLocaleString("es-AR")}
      {suffix}
    </span>
  );
}

export function HeroShowroom() {
  const reducedMotion = useSafeReducedMotion();
  const { addItem } = useWholesaleCart();
  const [activeIndex, setActiveIndex] = useState(0);

  // 3-plane scroll parallax
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgGridY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const packImageY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const floatingCardY = useTransform(scrollYProgress, [0, 1], [0, -18]);

  // Pointer 3D spring tilt (zero React state re-renders)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 150,
    damping: 20,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const spotlightProducts = HERO_SPOTLIGHT_IDS.map(
    (id) => CATALOG_PRODUCTS.find((p) => p.id === id) ?? CATALOG_PRODUCTS[0]
  );
  const activeProduct = spotlightProducts[activeIndex];
  const marginPct = Math.round(
    ((activeProduct.suggestedRetailArs - activeProduct.unitPriceArs) / activeProduct.unitPriceArs) *
      100
  );

  return (
    <section
      ref={sectionRef}
      id="inicio"
      className="relative min-h-[calc(100svh-6rem)] overflow-hidden border-b border-[var(--border-line)] bg-[var(--bg-stone)]"
    >
      {/* Plano 1 Parallax: grilla técnica industrial sutil */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: bgGridY }}
        className="pointer-events-none absolute inset-0 opacity-[0.28]"
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(24,23,21,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,23,21,0.06) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </motion.div>

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 py-8 sm:px-6 md:py-12 lg:grid-cols-12 lg:items-stretch lg:gap-10 lg:py-14">
        {/* Columna Izquierda: Propuesta comercial B2B */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="mb-6 inline-flex flex-wrap items-center gap-x-3 gap-y-1 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs text-[var(--ink-secondary)]"
            >
              <span className="inline-flex items-center gap-2 font-mono font-semibold text-[var(--ok-forest)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--ok-forest)] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--ok-forest)]" />
                </span>
                ENVÍOS GRATIS EN PACKS
              </span>
              <span className="text-[var(--border-line)]">|</span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Clock size={14} weight="bold" />
                Corte 14:30 hs · Sin CUIT para empezar
              </span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
              className="font-display max-w-[19ch] text-balance text-4xl font-bold leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl lg:text-[3.65rem]"
            >
              Ropa urbana mayorista por curva y pack, directo de Flores.
            </motion.h1>

            <motion.p
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.11, ease: [0.23, 1, 0.32, 1] }}
              className="mt-5 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
            >
              Packs oversize desde pocas unidades con envío gratis a todo el país, talles reales{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">S al XXXL</strong> y{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">38 al 48</strong>, y
              despacho en 24 hs a expresos para locales y revendedores.
            </motion.p>

            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <a
                href="#packs-estrella"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-[var(--accent)] bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--accent-hover)]"
              >
                <Truck size={18} weight="bold" />
                <span>Ver Packs Envío Gratis</span>
                <ArrowDownRight size={17} weight="bold" />
              </a>

              <a
                href="#catalogo"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-6 py-3 text-sm font-semibold text-[var(--ink-primary)] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-surface)]"
              >
                <Stack size={18} weight="bold" />
                <span>Catálogo por Curva (12 modelos)</span>
              </a>
            </motion.div>
          </div>

          {/* Matriz técnica operativa con contadores animados */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="mt-10 grid grid-cols-2 border border-[var(--border-line)] bg-[var(--bg-surface)] sm:grid-cols-4"
          >
            <div className="border-b border-r border-[var(--border-line)] p-4 sm:border-b-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Revendedores
              </p>
              <p className="mt-1.5 text-lg font-semibold text-[var(--ink-primary)]">
                <AnimatedNumber target={1420} prefix="+" reducedMotion={reducedMotion} />
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">Activos en 23 provincias</p>
            </div>

            <div className="border-b border-[var(--border-line)] p-4 sm:border-b-0 sm:border-r">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Mínimo curva
              </p>
              <p className="font-mono tabular-nums mt-1.5 text-lg font-semibold text-[var(--ink-primary)]">
                {formatARS(WHOLESALE_MIN_ARS)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">O packs desde 8 u.</p>
            </div>

            <div className="border-r border-[var(--border-line)] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Margen reventa
              </p>
              <p className="mt-1.5 text-lg font-semibold text-[var(--accent)]">
                <AnimatedNumber target={135} prefix="+" suffix="%" reducedMotion={reducedMotion} />
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">Etiqueta neutra lista</p>
            </div>

            <div className="p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                Expreso bonif.
              </p>
              <p className="font-mono tabular-nums mt-1.5 text-lg font-semibold text-[var(--ok-forest)]">
                {formatARS(FREE_DISPATCH_ARS)}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">Flete terminal sin cargo</p>
            </div>
          </motion.div>
        </div>

        {/* Columna Derecha: Escaparate de Packs Surtidos con 3D spring tilt + 3-plane parallax */}
        <div className="flex flex-col lg:col-span-5" style={{ perspective: 1000 }}>
          <motion.div
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={reducedMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, clipPath: "inset(0 0 12% 0)" }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, clipPath: "inset(0 0 0% 0)" }
            }
            transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
            className="relative flex-1 overflow-hidden border border-[var(--border-line)] bg-[#F5F3EE] shadow-[0_18px_36px_-22px_rgba(24,23,21,0.22)]"
          >
            <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#F5F3EE] sm:aspect-[4/3.8] lg:aspect-auto lg:h-full lg:min-h-[470px]">
              {/* Plano 2 Parallax: Foto de Pack Surtido estilo Pipi */}
              <motion.div
                style={reducedMotion ? undefined : { y: packImageY }}
                className="relative -top-[3%] h-[106%] w-full"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProduct.id}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={activeProduct.packImage}
                      alt={`${activeProduct.name} — pack mayorista surtido`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-contain object-center px-3 pb-24 pt-12"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Sello superior de lote */}
              <div className="absolute left-3 top-3 flex items-center gap-2 border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-3 py-1.5 backdrop-blur-sm">
                <MapPin size={14} weight="bold" className="text-[var(--accent)]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--ink-primary)]">
                  Stock Flores · {activeProduct.stockPacks} curvas · {activeProduct.sizeRange}
                </span>
              </div>

              {/* Plano 3 Parallax: Ficha técnica flotante de lote testigo */}
              <motion.div
                style={reducedMotion ? undefined : { y: floatingCardY }}
                className="absolute inset-x-3 bottom-3 border border-[var(--ink-primary)] bg-[var(--bg-surface)]/96 p-3.5 backdrop-blur-sm sm:p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {activeProduct.sku} · {activeProduct.gsmOrWeight}
                    </p>
                    <p className="font-display text-sm font-bold text-[var(--ink-primary)] sm:text-base">
                      {activeProduct.name}
                    </p>
                  </div>
                  <span className="shrink-0 bg-[var(--ok-soft)] px-2 py-1 font-mono tabular-nums text-[11px] font-semibold text-[var(--ok-forest)]">
                    +{marginPct}% margen
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-line)] pt-3">
                  <div className="flex items-baseline gap-4 font-mono tabular-nums">
                    <div>
                      <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                        Costo u. curva
                      </span>
                      <span className="text-base font-semibold text-[var(--ink-primary)]">
                        {formatARS(activeProduct.unitPriceArs)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                        Vidriera sug.
                      </span>
                      <span className="text-sm font-medium text-[var(--ink-secondary)]">
                        {formatARS(activeProduct.suggestedRetailArs)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addItem(
                        activeProduct,
                        activeProduct.colors[0].name,
                        activeProduct.colors[0].hex,
                        "curva",
                        1
                      )
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 bg-[var(--ink-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--bg-surface)] transition-transform duration-150 active:scale-[0.98] hover:bg-[var(--accent)]"
                  >
                    <Package size={15} weight="bold" />
                    <span>Sumar curva (4 u.)</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Selector rápido de 3 packs testigo */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {spotlightProducts.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex min-h-11 flex-col justify-center border px-3 py-2 text-left transition-colors duration-150 active:scale-[0.98] ${
                    isSelected
                      ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                      : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--ink-secondary)]"
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase opacity-75">{item.sku}</span>
                  <span className="truncate text-xs font-semibold">{item.category}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle size={15} weight="bold" className="text-[var(--ok-forest)]" />
              Retiro sin fila en Flores o envío a todo el país
            </span>
            <a
              href="#referencias"
              className="inline-flex items-center gap-1 font-semibold text-[var(--ink-primary)] underline underline-offset-4 hover:text-[var(--accent)]"
            >
              <span>Ver referencias</span>
              <ArrowRight size={13} weight="bold" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
