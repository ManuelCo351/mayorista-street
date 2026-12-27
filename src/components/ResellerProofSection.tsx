"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  CalendarCheck,
  CheckCircle,
  MapPin,
  UsersThree,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { DEMO_WHATSAPP_NUMBER, RESELLER_REFERENCES } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

export function ResellerProofSection() {
  const reducedMotion = useSafeReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Asymmetric dual-column parallax (applied cleanly on md+ via wrapper)
  const leftColY = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const rightColY = useTransform(scrollYProgress, [0, 1], [-16, 26]);

  const leftRefs = RESELLER_REFERENCES.filter((_, idx) => idx % 2 === 0);
  const rightRefs = RESELLER_REFERENCES.filter((_, idx) => idx % 2 === 1);

  const groupUrl = `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hola! Quiero sumarme al grupo de referencias mayoristas para ver pedidos reales."
  )}`;
  const visitUrl = `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Hola! Quiero agendar una visita al depósito de Aranguren 2940 en Flores para ver la calidad."
  )}`;

  return (
    <section
      ref={sectionRef}
      id="referencias"
      className="scroll-mt-20 overflow-hidden border-b border-[var(--border-line)] bg-[var(--ink-primary)] py-14 text-[var(--bg-surface)] md:py-20"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start">
        {/* Columna izquierda: Comunidad + historia de fábrica + CTAs */}
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, ease: [0.23, 1, 0.32, 1] }}
          className="lg:col-span-5 lg:sticky lg:top-24"
        >
          <div className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono text-xs text-[#C4F0D7]">
            <UsersThree size={16} weight="bold" />
            <span>+1.420 REVENDEDORES ACTIVOS EN ARGENTINA</span>
          </div>

          <h2 className="font-display mt-4 text-3xl font-bold tracking-[-0.03em] text-[var(--bg-surface)] sm:text-4xl">
            Referencias reales de locales y emprendedores del país
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#C6C1B8] sm:text-base">
            Antes de hacer tu primer pedido podés entrar a nuestro grupo abierto de WhatsApp, ver
            fotos de fardos entregados en tu provincia y pedir referencias directas a clientes que
            reponen todas las semanas.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 border-y border-white/15 py-5 font-mono tabular-nums">
            <div>
              <span className="block text-2xl font-bold text-[var(--bg-surface)]">23</span>
              <span className="text-xs text-[#B5AFA4]">Provincias con envíos activos</span>
            </div>
            <div>
              <span className="block text-2xl font-bold text-[#7AD0A1]">98.4%</span>
              <span className="text-xs text-[#B5AFA4]">Reposición recurrente mensual</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={groupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 bg-[var(--ok-forest)] px-5 text-sm font-semibold text-[#FAF8F5] transition-transform duration-150 active:scale-[0.98] hover:bg-[#1C432F]"
            >
              <WhatsappLogo size={20} weight="fill" />
              <span>Unirme al Grupo de Referencias WhatsApp</span>
              <ArrowUpRight size={16} weight="bold" />
            </a>

            <a
              href={visitUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 border border-white/25 bg-white/[0.04] px-5 text-sm font-semibold text-[var(--bg-surface)] transition-colors hover:border-white/50 hover:bg-white/[0.09]"
            >
              <CalendarCheck size={18} weight="bold" className="text-[var(--accent)]" />
              <span>Agendar visita al depósito Flores</span>
            </a>
          </div>
        </motion.div>

        {/* Columna derecha: Muro de referencias con parallax dual asimétrico */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-7">
          <motion.div
            style={reducedMotion ? undefined : { y: leftColY }}
            className="space-y-4"
          >
            {leftRefs.map((refItem) => (
              <ReferenceCard key={refItem.id} item={refItem} />
            ))}
          </motion.div>

          <motion.div
            style={reducedMotion ? undefined : { y: rightColY }}
            className="space-y-4 md:mt-8"
          >
            {rightRefs.map((refItem) => (
              <ReferenceCard key={refItem.id} item={refItem} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ReferenceCard({ item }: { item: (typeof RESELLER_REFERENCES)[number] }) {
  return (
    <article className="border border-white/12 bg-[#22201D] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-sm font-bold text-[var(--bg-surface)]">{item.name}</p>
          <p className="font-mono text-[11px] text-[#A8A298]">{item.storeHandle}</p>
        </div>
        <span className="inline-flex items-center gap-1 bg-[#24543B]/45 px-2 py-1 font-mono text-[10px] font-semibold text-[#9CE3BC]">
          <CheckCircle size={12} weight="fill" />
          Verificado
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3 border border-white/10 bg-[#181715] p-2.5">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-[#F5F3EE]">
          <Image
            src={item.productImage}
            alt={item.orderLabel}
            fill
            sizes="56px"
            className="object-contain p-1"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-mono text-[11px] font-semibold text-[var(--bg-surface)]">
            {item.orderLabel}
          </p>
          <p className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-[#A8A298]">
            <MapPin size={11} weight="bold" className="shrink-0 text-[var(--accent)]" />
            <span className="truncate">{item.cityProvince}</span>
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#D8D3CA] sm:text-sm">
        &ldquo;{item.quote}&rdquo;
      </p>

      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-[#9E988E]">
        <span>{item.receivedDate}</span>
        <span className="tabular-nums">{item.unitsOrdered} prendas recibidas</span>
      </div>
    </article>
  );
}
