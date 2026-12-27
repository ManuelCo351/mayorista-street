"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CaretDown,
  CheckCircle,
  FilePdf,
  WarningCircle,
} from "@phosphor-icons/react";
import { WHOLESALE_FAQS, sanitizeText } from "@/data/catalog";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

interface LeadFormData {
  fullName: string;
  storeName: string;
  whatsapp: string;
  cityProvince: string;
  monthlyVolume: string;
}

interface LeadFormErrors {
  fullName?: string;
  storeName?: string;
  whatsapp?: string;
  cityProvince?: string;
}

export function FaqAndLeadSection() {
  const reducedMotion = useSafeReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string>(WHOLESALE_FAQS[0].id);

  const [form, setForm] = useState<LeadFormData>({
    fullName: "",
    storeName: "",
    whatsapp: "",
    cityProvince: "",
    monthlyVolume: "250k-600k",
  });
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [clientCode, setClientCode] = useState<string>("");

  const validate = (): LeadFormErrors => {
    const nextErrors: LeadFormErrors = {};
    const name = sanitizeText(form.fullName, 70);
    const store = sanitizeText(form.storeName, 70);
    const phoneDigits = form.whatsapp.replace(/\D/g, "");
    const city = sanitizeText(form.cityProvince, 70);

    if (name.length < 3) {
      nextErrors.fullName = "Ingresá tu nombre y apellido (mínimo 3 caracteres).";
    }
    if (store.length < 2) {
      nextErrors.storeName = "Indicá el nombre de tu local, showroom o cuenta de venta.";
    }
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      nextErrors.whatsapp = "Ingresá un WhatsApp válido con código de área (ej. 11 4523-8810).";
    }
    if (city.length < 3) {
      nextErrors.cityProvince = "Indicá tu localidad y provincia para cotizar expresos.";
    }
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setStatus("submitting");
    window.setTimeout(() => {
      const code = `CLI-AR-${Math.floor(3000 + Math.random() * 6800)}`;
      setClientCode(code);
      setStatus("success");
    }, 450);
  };

  return (
    <section
      id="lista-pdf"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-stone)] py-14 md:py-20"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
        {/* Columna Izquierda: Formulario Alta Lista Mayorista PDF */}
        <div className="border border-[var(--border-line)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            <FilePdf size={18} weight="bold" />
            <span>Lista de precios temporada 2026</span>
          </div>
          <h2 className="font-display mt-2 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-3xl">
            Alta para Catálogo PDF Mayorista
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Recibí el catálogo actualizado con tabla de medidas reales, stock semanal y lista de
            precios por curva antes de cada ingreso.
          </p>

          {status === "success" ? (
            <div
              role="status"
              className="mt-6 border border-[var(--ok-forest)] bg-[var(--ok-soft)] p-5"
            >
              <div className="flex items-center gap-2 font-display text-base font-bold text-[var(--ok-forest)]">
                <CheckCircle size={20} weight="fill" />
                <span>Alta mayorista registrada (Demo)</span>
              </div>
              <p className="mt-2 text-sm text-[var(--ink-primary)]">
                Tu código de cliente preferencial es{" "}
                <strong className="font-mono">{clientCode}</strong>. Te habilitamos acceso a la
                lista de precios vigente para{" "}
                <strong className="font-medium">{sanitizeText(form.storeName, 60)}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setForm({
                    fullName: "",
                    storeName: "",
                    whatsapp: "",
                    cityProvince: "",
                    monthlyVolume: "250k-600k",
                  });
                }}
                className="mt-4 inline-flex min-h-11 items-center border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-4 text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
              >
                Registrar otro comercio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="lead-name"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                >
                  Nombre y apellido *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, fullName: e.target.value }));
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                  }}
                  aria-invalid={Boolean(errors.fullName)}
                  placeholder="Ej. Matías Pereyra"
                  className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-3.5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                />
                {errors.fullName && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]"
                  >
                    <WarningCircle size={15} weight="bold" className="shrink-0" />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="lead-store"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                >
                  Local / Showroom o Instagram *
                </label>
                <input
                  id="lead-store"
                  type="text"
                  value={form.storeName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, storeName: e.target.value }));
                    if (errors.storeName) setErrors((prev) => ({ ...prev, storeName: undefined }));
                  }}
                  aria-invalid={Boolean(errors.storeName)}
                  placeholder="Ej. @sururbano.ind / Local Córdoba"
                  className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-3.5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                />
                {errors.storeName && (
                  <p
                    role="alert"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]"
                  >
                    <WarningCircle size={15} weight="bold" className="shrink-0" />
                    <span>{errors.storeName}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lead-whatsapp"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                  >
                    WhatsApp *
                  </label>
                  <input
                    id="lead-whatsapp"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.whatsapp}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, whatsapp: e.target.value }));
                      if (errors.whatsapp) setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                    }}
                    aria-invalid={Boolean(errors.whatsapp)}
                    placeholder="Ej. 351 644-2910"
                    className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-3.5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                  />
                  {errors.whatsapp && (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]"
                    >
                      <WarningCircle size={15} weight="bold" className="shrink-0" />
                      <span>{errors.whatsapp}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lead-city"
                    className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                  >
                    Localidad y provincia *
                  </label>
                  <input
                    id="lead-city"
                    type="text"
                    value={form.cityProvince}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, cityProvince: e.target.value }));
                      if (errors.cityProvince) {
                        setErrors((prev) => ({ ...prev, cityProvince: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.cityProvince)}
                    placeholder="Ej. Rosario, Santa Fe"
                    className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-3.5 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
                  />
                  {errors.cityProvince && (
                    <p
                      role="alert"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)]"
                    >
                      <WarningCircle size={15} weight="bold" className="shrink-0" />
                      <span>{errors.cityProvince}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="lead-volume"
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
                >
                  Volumen estimado de reposición mensual
                </label>
                <select
                  id="lead-volume"
                  value={form.monthlyVolume}
                  onChange={(e) => setForm((prev) => ({ ...prev, monthlyVolume: e.target.value }))}
                  className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-3.5 text-[var(--ink-primary)] focus:border-[var(--ink-primary)] focus:outline-none"
                >
                  <option value="250k-600k">Entre $ 240.000 y $ 600.000 / mes</option>
                  <option value="600k-1.5m">Entre $ 600.000 y $ 1.500.000 / mes</option>
                  <option value="1.5m+">Más de $ 1.500.000 / mes (Local multimarca)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="inline-flex min-h-12 w-full items-center justify-center border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-5 py-3 text-sm font-semibold text-[var(--bg-surface)] transition-transform duration-150 active:scale-[0.98] hover:border-[var(--accent)] hover:bg-[var(--accent)] disabled:opacity-60"
              >
                {status === "submitting"
                  ? "Generando acceso mayorista..."
                  : "Solicitar catálogo PDF y lista mayorista"}
              </button>
            </form>
          )}
        </div>

        {/* Columna Derecha: Preguntas Frecuentes Mayoristas */}
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-3xl">
            Preguntas Frecuentes de Revendedores
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">
            Condiciones operativas de compra, etiquetas neutras, cambios y envíos al interior.
          </p>

          <div className="mt-6 divide-y divide-[var(--border-line)] border border-[var(--border-line)] bg-[var(--bg-surface)]">
            {WHOLESALE_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${faq.id}`}
                    onClick={() => setOpenFaqId(isOpen ? "" : faq.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--bg-stone)]/50"
                  >
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)] sm:text-base">
                      {faq.question}
                    </span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      className={`shrink-0 text-[var(--ink-secondary)] transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[var(--accent)]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${faq.id}`}
                        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
