"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import {
  CheckCircle,
  CheckSquareOffset,
  ClipboardText,
  MapPinLine,
  Package,
  Truck,
} from "@phosphor-icons/react";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

const PROCESS_STEPS = [
  {
    code: "ETAPA 01",
    timing: "15 MIN",
    title: "Armado de curva y reserva inmediata de stock",
    description:
      "Cargás las curvas desde el catálogo o packs emprendedores y enviás el remito por WhatsApp. Confirmamos disponibilidad física en estantería y bloqueamos tu lote por 24 horas.",
    detail: "Sin esperar días por cotización: stock real de galpón actualizado cada mañana.",
    icon: ClipboardText,
  },
  {
    code: "ETAPA 02",
    timing: "2 A 4 HS",
    title: "Control de curva, costuras y empaque termosellado",
    description:
      "Nuestro equipo verifica talle por talle (S–XXXL / 38–48), cierres metálicos y terminaciones. Cada prenda se embolsa individualmente con etiqueta neutra y se zuncha en fardo reforzado.",
    detail: "Embalaje impermeable resistente a manipuleo en transportes de larga distancia.",
    icon: CheckSquareOffset,
  },
  {
    code: "ETAPA 03",
    timing: "MISMO DÍA / 24 HS",
    title: "Retiro express en Flores o despacho a expreso elegido",
    description:
      "Si retirás en Aranguren 2940 pasás directo por mostrador de pedidos armados sin hacer fila. Si sos del interior, nuestra camioneta despacha todos los días a las 15:30 hs.",
    detail: "Despacho a Correo Argentino, Vía Cargo, Andreani, MD Cargas, Crucero y CTC Soldati.",
    icon: Truck,
  },
  {
    code: "ETAPA 04",
    timing: "EN EL ACTO",
    title: "Foto del bulto pesado y envío de número de guía",
    description:
      "Apenas ingresa al transporte te enviamos foto del fardo rotulado, peso declarado y remito de seguimiento para que coordines la recepción en tu local o sucursal.",
    detail: "Envío GRATIS por Correo Argentino en Packs Emprendedores o flete bonificado desde $ 480.000.",
    icon: Package,
  },
];

const CARRIERS = [
  "Correo Argentino",
  "Vía Cargo",
  "Andreani",
  "Crucero Express",
  "MD Cargas",
  "CTC Villa Soldati",
  "Expresos Pompeya",
  "Comisionistas GBA",
];

function estimateByPostalCode(rawCp: string) {
  const digits = rawCp.replace(/\D/g, "");
  if (digits.length < 4) return null;
  const num = Number(digits.slice(0, 4));
  if (num >= 1000 && num <= 1499) {
    return {
      zone: "CABA · Capital Federal",
      eta: "Retiro en el día o moto/flete 24 hs",
      packShipping: "GRATIS en Packs Emprendedores",
      carrier: "Retiro Flores / Correo Argentino / Flete CABA",
    };
  }
  if (num >= 1500 && num <= 1999) {
    return {
      zone: "Gran Buenos Aires (GBA)",
      eta: "24 a 48 hs hábiles",
      packShipping: "GRATIS en Packs Emprendedores",
      carrier: "Correo Argentino / Comisionistas GBA",
    };
  }
  if (num >= 2000 && num <= 3999) {
    return {
      zone: "Litoral / Santa Fe / Entre Ríos / Corrientes",
      eta: "48 hs hábiles a terminal o sucursal",
      packShipping: "GRATIS por Correo Argentino en Packs",
      carrier: "Vía Cargo / Correo Argentino / MD Cargas",
    };
  }
  if (num >= 5000 && num <= 5999) {
    return {
      zone: "Córdoba / Cuyo / San Luis",
      eta: "48 hs hábiles a terminal o sucursal",
      packShipping: "GRATIS por Correo Argentino en Packs",
      carrier: "Vía Cargo / Crucero Express / Correo Argentino",
    };
  }
  if (num >= 8000 && num <= 9499) {
    return {
      zone: "Patagonia / Sur Argentino",
      eta: "72 a 96 hs hábiles con seguimiento",
      packShipping: "GRATIS por Correo Argentino en Packs",
      carrier: "Vía Cargo / Correo Argentino / Andreani",
    };
  }
  return {
    zone: "Interior del País",
    eta: "48 a 72 hs hábiles",
    packShipping: "GRATIS por Correo Argentino en Packs",
    carrier: "Vía Cargo / Correo Argentino / Expreso en CTC",
  };
}

export function DispatchProcessSection() {
  const reducedMotion = useSafeReducedMotion();
  const [postalCode, setPostalCode] = useState("");
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
  });

  const cpEstimate = estimateByPostalCode(postalCode);

  return (
    <section
      id="despacho"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-surface)] py-14 md:py-20"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Columna Izquierda Sticky */}
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
            Proceso de Compra y Despacho a Expresos
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Operamos a 2 cuadras de Av. Avellaneda y Nazca con circuito exclusivo para reposición
            rápida de locales del interior y AMBA.
          </p>

          {/* Cotizador instantáneo por Código Postal (inspirado en Pipi) */}
          <div className="mt-6 border border-[var(--ink-primary)] bg-[var(--bg-stone)] p-4 sm:p-5">
            <label
              htmlFor="cp-estimator"
              className="font-mono block text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
            >
              Calcular envío por Código Postal
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="cp-estimator"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="Ej. 5000 (Córdoba), 2000, 8300"
                className="min-h-11 flex-1 border border-[var(--border-line)] bg-[var(--bg-surface)] px-3.5 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPostalCode(postalCode.length === 4 ? "" : "5000")}
                className="min-h-11 shrink-0 border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-3.5 font-mono text-xs font-semibold uppercase text-[var(--bg-surface)] hover:bg-[var(--accent)] hover:border-[var(--accent)]"
              >
                {postalCode.length === 4 ? "Limpiar" : "Probar 5000"}
              </button>
            </div>

            <AnimatePresence mode="wait">
              {cpEstimate && (
                <motion.div
                  key={cpEstimate.zone}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="mt-3 border border-[var(--ok-forest)]/40 bg-[var(--ok-soft)] p-3 text-xs"
                >
                  <p className="flex items-center gap-1.5 font-display font-bold text-[var(--ok-forest)]">
                    <CheckCircle size={15} weight="fill" />
                    <span>{cpEstimate.zone}</span>
                  </p>
                  <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                    {cpEstimate.packShipping}
                  </p>
                  <p className="mt-0.5 text-[var(--ink-secondary)]">
                    {cpEstimate.carrier} · {cpEstimate.eta}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-4 border border-[var(--border-line)] bg-[var(--bg-stone)] p-4 sm:p-5">
            <div className="flex items-start gap-2.5">
              <MapPinLine
                size={20}
                weight="bold"
                className="mt-0.5 shrink-0 text-[var(--accent)]"
              />
              <div className="text-sm">
                <p className="font-display font-bold text-[var(--ink-primary)]">
                  Showroom y Depósito Flores
                </p>
                <p className="text-[var(--ink-secondary)]">
                  Dr. Juan Felipe Aranguren 2940, C1406 CABA
                </p>
                <p className="font-mono mt-1 text-xs text-[var(--ink-muted)]">
                  Lun–Vie 07:30 a 16:30 hs · Sáb 08:00 a 13:00 hs
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border-line)] pt-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Medios de pago mayoristas
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[var(--ink-secondary)]">
                <li>Transferencia bancaria CBU / Alias (acreditación inmediata)</li>
                <li>Efectivo en depósito Flores (-5% adicional pago billete)</li>
              </ul>
            </div>

            <div className="mt-4 border-t border-[var(--border-line)] pt-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Expresos habituales con salida diaria
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CARRIERS.map((carrier) => (
                  <span
                    key={carrier}
                    className="border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-primary)]"
                  >
                    {carrier}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha Scrolleable con riel de progreso dibujado por scroll */}
        <div ref={timelineRef} className="relative pl-6 sm:pl-9 lg:col-span-7">
          {/* Riel vertical de fondo + barra animada scaleY */}
          <div
            aria-hidden="true"
            className="absolute bottom-6 left-2 top-6 w-[2px] bg-[var(--border-line)] sm:left-3"
          >
            <motion.div
              style={{ scaleY: reducedMotion ? scrollYProgress : railScaleY }}
              className="h-full w-full origin-top bg-[var(--accent)]"
            />
          </div>

          <div className="space-y-4">
            {PROCESS_STEPS.map((step, index) => {
              const Icon = step.icon;
              const delays = [0, 0.055, 0.095, 0.125];
              return (
                <motion.article
                  key={step.code}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.22 }}
                  transition={{
                    duration: 0.45,
                    delay: reducedMotion ? 0 : delays[index],
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  className="relative border border-[var(--border-line)] bg-[var(--bg-stone)] p-5 sm:p-6"
                >
                  {/* Nodo sobre el riel */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-[22px] top-7 h-3 w-3 border-2 border-[var(--accent)] bg-[var(--bg-surface)] sm:-left-[30px]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                      <Icon size={18} weight="bold" />
                      {step.code}
                    </span>
                    <span className="border border-[var(--border-line)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono tabular-nums text-[11px] font-semibold text-[var(--ink-primary)]">
                      {step.timing}
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {step.description}
                  </p>
                  <p className="mt-3 border-t border-[var(--border-line)] pt-3 font-mono text-xs text-[var(--ink-muted)]">
                    {step.detail}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
