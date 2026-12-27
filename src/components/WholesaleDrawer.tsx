"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle,
  Copy,
  Minus,
  Package,
  Plus,
  Trash,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import {
  DEMO_WHATSAPP_NUMBER,
  FREE_DISPATCH_ARS,
  WHOLESALE_MIN_ARS,
  formatARS,
  getPackOption,
  sanitizeText,
} from "@/data/catalog";
import {
  CASH_DISCOUNT_RATE,
  PROVINCES,
  getPaymentOptions,
  getShippingOptions,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/data/shipping";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

type Step = "cart" | "envio" | "pago" | "done";

interface Form {
  email: string;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  cp: string;
  calle: string;
  numero: string;
  ciudad: string;
  provincia: string;
  notas: string;
}

const EMPTY_FORM: Form = {
  email: "",
  nombre: "",
  apellido: "",
  dni: "",
  telefono: "",
  cp: "",
  calle: "",
  numero: "",
  ciudad: "",
  provincia: "Buenos Aires",
  notas: "",
};

const STEP_LABELS: { id: Exclude<Step, "done">; label: string }[] = [
  { id: "cart", label: "1 Carrito" },
  { id: "envio", label: "2 Envío" },
  { id: "pago", label: "3 Pago" },
];

const INPUT =
  "min-h-11 w-full border bg-[var(--bg-surface)] px-3 text-sm focus:border-[var(--ink-primary)] focus:outline-none";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[11px] font-semibold uppercase text-[var(--ink-secondary)]">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--accent)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function WholesaleDrawer() {
  const reducedMotion = useSafeReducedMotion();
  const cart = useWholesaleCart();
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    updatePacksCount,
    removeItem,
    clearCart,
    loadSamplePack,
    totalPacks,
    totalGarments,
    subtotalArs,
    volumeDiscountRate,
    volumeDiscountArs,
    finalTotalArs,
    minProgressPercent,
    freeDispatchProgressPercent,
    meetsWholesaleMin,
    hasFreeDispatch,
  } = cart;

  const [step, setStep] = useState<Step>("cart");
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shippingId, setShippingId] = useState<ShippingMethodId | null>(null);
  const [payment, setPayment] = useState<PaymentMethodId>("transferencia");
  const [receipt, setReceipt] = useState<{ number: string; date: string; text: string; total: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  const set = (key: keyof Form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const options = getShippingOptions(form.cp, totalPacks, finalTotalArs);
  const shipping = options?.find((o) => o.id === shippingId) ?? null;
  const shippingArs = shipping?.priceArs ?? 0;
  const paymentOptions = getPaymentOptions(shippingId);
  const activePayment = paymentOptions.some((p) => p.id === payment) ? payment : "transferencia";
  const cashDiscountArs =
    activePayment === "efectivo_deposito" ? Math.round(finalTotalArs * CASH_DISCOUNT_RATE) : 0;
  const grandTotal = finalTotalArs + shippingArs - cashDiscountArs;

  const validateEnvio = () => {
    const e: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = "Ingresá un email válido";
    if (!shipping) e.cp = "Ingresá tu código postal y elegí un método de envío";
    if (sanitizeText(form.nombre, 40).length < 2) e.nombre = "Ingresá un nombre válido";
    if (sanitizeText(form.apellido, 40).length < 2) e.apellido = "Ingresá un apellido válido";
    if (!/^\d{7,8}$/.test(form.dni.trim())) e.dni = "Ingresá un DNI válido, sin puntos";
    if (form.telefono.replace(/\D/g, "").length < 10) e.telefono = "Ingresá un teléfono con código de área";
    if (shipping?.requiresAddress) {
      if (sanitizeText(form.calle, 60).length < 2) e.calle = "Ingresá una calle válida";
      if (!/^\d{1,6}$/.test(form.numero.trim())) e.numero = "Ingresá un número de calle válido";
      if (sanitizeText(form.ciudad, 60).length < 2) e.ciudad = "Ingresá una ciudad válida";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildMessage = (number: string) => {
    const s = (v: string, n = 60) => sanitizeText(v, n);
    const lines = items.map((it) => {
      const pack = getPackOption(it.packType);
      const u = it.packsCount * it.unitsPerPack;
      return `- ${it.sku} | ${it.name} | ${it.colorName} | ${it.packsCount}x ${pack.shortLabel} = ${u} u. | ${formatARS(u * it.unitPriceArs)}`;
    });
    return [
      `PEDIDO MAYORISTA ${number} - ARANGUREN 2940`,
      `Cliente: ${s(form.nombre)} ${s(form.apellido)} | DNI ${s(form.dni, 8)} | Tel ${s(form.telefono, 20)}`,
      `Email: ${s(form.email, 80)}`,
      `Envío: ${shipping?.label ?? "-"} | CP ${s(form.cp, 4)}`,
      shipping?.requiresAddress
        ? `Domicilio: ${s(form.calle)} ${s(form.numero, 6)}, ${s(form.ciudad)}, ${s(form.provincia)}`
        : "Retira en depósito Flores (Aranguren 2940)",
      `Pago: ${activePayment === "efectivo_deposito" ? "Efectivo en depósito (-5%)" : "Transferencia (envío comprobante por este chat)"}`,
      form.notas ? `Notas: ${s(form.notas, 200)}` : "",
      "",
      "DETALLE:",
      ...lines,
      "",
      `Prendas: ${totalGarments} | Bultos: ${totalPacks}`,
      `Subtotal: ${formatARS(subtotalArs)}`,
      volumeDiscountRate > 0 ? `Dto. volumen ${Math.round(volumeDiscountRate * 100)}%: -${formatARS(volumeDiscountArs)}` : "",
      cashDiscountArs > 0 ? `Dto. efectivo 5%: -${formatARS(cashDiscountArs)}` : "",
      `Envío: ${shipping?.priceArs === null ? "a pagar en destino" : formatARS(shippingArs)}`,
      `TOTAL: ${formatARS(grandTotal)}`,
      meetsWholesaleMin ? "" : `Aviso: faltan ${formatARS(WHOLESALE_MIN_ARS - finalTotalArs)} para el mínimo mayorista`,
    ]
      .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
      .join("\n");
  };

  const finalize = () => {
    const now = new Date();
    const number = `REM-FLR-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;
    setReceipt({
      number,
      date: now.toLocaleString("es-AR", { dateStyle: "short", timeStyle: "short" }),
      text: buildMessage(number),
      total: grandTotal,
    });
    setStep("done");
  };

  const reset = () => {
    clearCart();
    setForm(EMPTY_FORM);
    setReceipt(null);
    setShippingId(null);
    setStep("cart");
  };

  const waUrl = receipt
    ? `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(receipt.text)}`
    : "#";

  const err = (k: string) => (errors[k] ? "border-[var(--accent)]" : "border-[var(--border-line)]");

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wholesale-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#181715]/55 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={reducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
            className="relative z-10 flex h-[100dvh] w-full max-w-lg flex-col border-l border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-line)] bg-[var(--bg-stone)] px-4 py-3 sm:px-5">
              <div>
                <h2 id="wholesale-drawer-title" className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {step === "done" ? "Pedido confirmado (Demo)" : "Tu pedido mayorista"}
                </h2>
                <p className="font-mono tabular-nums text-xs text-[var(--ink-secondary)]">
                  {totalPacks} bultos · {totalGarments} prendas
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Cerrar pedido mayorista"
                className="inline-flex h-11 w-11 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] hover:border-[var(--ink-primary)]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {step !== "done" && (
              <ol className="grid grid-cols-3 border-b border-[var(--border-line)] font-mono text-[11px] font-semibold uppercase">
                {STEP_LABELS.map((s) => (
                  <li
                    key={s.id}
                    className={`px-3 py-2 text-center ${
                      step === s.id
                        ? "bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {s.label}
                  </li>
                ))}
              </ol>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  {step === "cart" &&
                    (items.length === 0 ? (
                      <div className="flex flex-col items-center border border-dashed border-[var(--border-line)] bg-[var(--bg-stone)] px-5 py-12 text-center">
                        <Package size={32} className="text-[var(--ink-muted)]" />
                        <p className="font-display mt-3 text-base font-bold">Tu pedido está vacío</p>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          Sumá curvas del catálogo o cargá un pack testigo de 16 prendas.
                        </p>
                        <button
                          type="button"
                          onClick={loadSamplePack}
                          className="mt-5 inline-flex min-h-11 items-center bg-[var(--ink-primary)] px-4 text-xs font-semibold uppercase tracking-wider text-[var(--bg-surface)] hover:bg-[var(--accent)]"
                        >
                          Cargar pack testigo (16 u.)
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold">
                                {meetsWholesaleMin
                                  ? "Mínimo mayorista habilitado"
                                  : `Faltan ${formatARS(WHOLESALE_MIN_ARS - finalTotalArs)} para el mínimo`}
                              </span>
                              <span className="font-mono tabular-nums text-[var(--ink-muted)]">{minProgressPercent}%</span>
                            </div>
                            <div className="mt-1 h-2 bg-[var(--bg-panel)]">
                              <div
                                className={`h-full transition-all duration-300 ${meetsWholesaleMin ? "bg-[var(--ok-forest)]" : "bg-[var(--accent)]"}`}
                                style={{ width: `${minProgressPercent}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-xs text-[var(--ink-secondary)]">
                              <span>
                                {hasFreeDispatch
                                  ? "Flete a terminal bonificado"
                                  : `Faltan ${formatARS(FREE_DISPATCH_ARS - finalTotalArs)} para flete bonificado`}
                              </span>
                              <span className="font-mono tabular-nums">{freeDispatchProgressPercent}%</span>
                            </div>
                            <div className="mt-1 h-1.5 bg-[var(--bg-panel)]">
                              <div className="h-full bg-[var(--ok-forest)] transition-all duration-300" style={{ width: `${freeDispatchProgressPercent}%` }} />
                            </div>
                          </div>
                        </div>

                        <ul className="divide-y divide-[var(--border-line)] border border-[var(--border-line)] bg-[var(--bg-stone)]">
                          {items.map((item) => {
                            const pack = getPackOption(item.packType);
                            const u = item.packsCount * item.unitsPerPack;
                            return (
                              <li key={item.key} className="flex gap-3 p-3.5">
                                <div className="relative h-16 w-14 shrink-0 overflow-hidden border border-[var(--border-line)] bg-[#F5F3EE]">
                                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-contain p-0.5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <span className="font-mono text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                                        {item.sku} · {pack.shortLabel}
                                      </span>
                                      <p className="truncate font-display text-sm font-bold">{item.name}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => removeItem(item.key)}
                                      aria-label={`Quitar ${item.name}`}
                                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--ink-muted)] hover:text-[var(--accent)]"
                                    >
                                      <Trash size={16} weight="bold" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-[var(--ink-secondary)]">
                                    {item.colorName} · <span className="font-mono">{pack.sizes}</span>
                                  </p>
                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-surface)]">
                                      <button type="button" onClick={() => updatePacksCount(item.key, -1)} aria-label={`Restar un bulto de ${item.name}`} className="inline-flex h-11 w-10 items-center justify-center">
                                        <Minus size={13} weight="bold" />
                                      </button>
                                      <span className="font-mono tabular-nums w-8 text-center text-xs font-bold">{item.packsCount}</span>
                                      <button type="button" onClick={() => updatePacksCount(item.key, 1)} aria-label={`Sumar un bulto de ${item.name}`} className="inline-flex h-11 w-10 items-center justify-center">
                                        <Plus size={13} weight="bold" />
                                      </button>
                                    </div>
                                    <div className="text-right font-mono tabular-nums">
                                      <span className="block text-sm font-bold">{formatARS(u * item.unitPriceArs)}</span>
                                      <span className="block text-[10px] text-[var(--ink-muted)]">{u} u.</span>
                                    </div>
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}

                  {step === "envio" && (
                    <div className="space-y-4">
                      <Field id="f-email" label="Email" error={errors.email}>
                        <input id="f-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={`${INPUT} ${err("email")}`} />
                      </Field>

                      <Field id="f-cp" label="Código postal de destino" error={errors.cp}>
                        <input
                          id="f-cp"
                          inputMode="numeric"
                          maxLength={4}
                          value={form.cp}
                          onChange={(e) => {
                            set("cp", e.target.value.replace(/\D/g, "").slice(0, 4));
                            setShippingId(null);
                          }}
                          placeholder="Ej. 5000"
                          className={`${INPUT} font-mono ${err("cp")}`}
                        />
                      </Field>

                      {options && (
                        <fieldset className="space-y-2">
                          <legend className="font-mono mb-1 text-[11px] font-semibold uppercase text-[var(--ink-primary)]">
                            Método de envío
                          </legend>
                          {options.map((o) => {
                            const selected = shippingId === o.id;
                            return (
                              <button
                                key={o.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setShippingId(o.id)}
                                className={`flex min-h-12 w-full items-start justify-between gap-3 border px-3 py-2.5 text-left ${
                                  selected
                                    ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                                    : "border-[var(--border-line)] bg-[var(--bg-stone)]"
                                }`}
                              >
                                <div>
                                  <span className="block text-xs font-bold">{o.label}</span>
                                  <span className={`block text-[11px] ${selected ? "text-[var(--bg-panel)]" : "text-[var(--ink-secondary)]"}`}>
                                    {o.detail} · {o.eta}
                                  </span>
                                </div>
                                <span className="font-mono tabular-nums shrink-0 text-xs font-bold">
                                  {o.priceArs === null ? "En destino" : o.priceArs === 0 ? "Gratis" : formatARS(o.priceArs)}
                                </span>
                              </button>
                            );
                          })}
                        </fieldset>
                      )}

                      {shipping && (
                        <>
                          <p className="font-mono text-[11px] font-semibold uppercase">
                            {shipping.requiresAddress ? "Datos del destinatario" : "Datos de quién retira"}
                          </p>
                          <div className="grid grid-cols-2 gap-3">
                            <Field id="f-nombre" label="Nombre" error={errors.nombre}>
                              <input id="f-nombre" autoComplete="given-name" value={form.nombre} onChange={(e) => set("nombre", e.target.value)} className={`${INPUT} ${err("nombre")}`} />
                            </Field>
                            <Field id="f-apellido" label="Apellido" error={errors.apellido}>
                              <input id="f-apellido" autoComplete="family-name" value={form.apellido} onChange={(e) => set("apellido", e.target.value)} className={`${INPUT} ${err("apellido")}`} />
                            </Field>
                            <Field id="f-dni" label="DNI" error={errors.dni}>
                              <input id="f-dni" inputMode="numeric" maxLength={8} value={form.dni} onChange={(e) => set("dni", e.target.value.replace(/\D/g, ""))} className={`${INPUT} font-mono ${err("dni")}`} />
                            </Field>
                            <Field id="f-tel" label="Teléfono" error={errors.telefono}>
                              <input id="f-tel" type="tel" autoComplete="tel" value={form.telefono} onChange={(e) => set("telefono", e.target.value)} className={`${INPUT} ${err("telefono")}`} />
                            </Field>
                          </div>

                          {shipping.requiresAddress && (
                            <div className="grid grid-cols-2 gap-3">
                              <Field id="f-calle" label="Calle" error={errors.calle}>
                                <input id="f-calle" value={form.calle} onChange={(e) => set("calle", e.target.value)} className={`${INPUT} ${err("calle")}`} />
                              </Field>
                              <Field id="f-num" label="Número" error={errors.numero}>
                                <input id="f-num" inputMode="numeric" value={form.numero} onChange={(e) => set("numero", e.target.value)} className={`${INPUT} font-mono ${err("numero")}`} />
                              </Field>
                              <Field id="f-ciudad" label="Ciudad" error={errors.ciudad}>
                                <input id="f-ciudad" value={form.ciudad} onChange={(e) => set("ciudad", e.target.value)} className={`${INPUT} ${err("ciudad")}`} />
                              </Field>
                              <Field id="f-prov" label="Provincia">
                                <select id="f-prov" value={form.provincia} onChange={(e) => set("provincia", e.target.value)} className={`${INPUT} border-[var(--border-line)]`}>
                                  {PROVINCES.map((p) => (
                                    <option key={p}>{p}</option>
                                  ))}
                                </select>
                              </Field>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {step === "pago" && (
                    <div className="space-y-4">
                      <fieldset className="space-y-2">
                        <legend className="font-mono mb-1 text-[11px] font-semibold uppercase">Seleccioná cómo querés pagar</legend>
                        {paymentOptions.map((p) => {
                          const selected = activePayment === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setPayment(p.id)}
                              className={`flex min-h-12 w-full items-start justify-between gap-3 border px-3 py-2.5 text-left ${
                                selected
                                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                                  : "border-[var(--border-line)] bg-[var(--bg-stone)]"
                              }`}
                            >
                              <div>
                                <span className="block text-xs font-bold">{p.label}</span>
                                <span className={`block text-[11px] ${selected ? "text-[var(--bg-panel)]" : "text-[var(--ink-secondary)]"}`}>{p.detail}</span>
                              </div>
                              {p.badge && <span className="font-mono shrink-0 bg-[var(--ok-forest)] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF8F5]">{p.badge}</span>}
                            </button>
                          );
                        })}
                        {shippingId !== "retiro_flores" && (
                          <p className="text-[11px] text-[var(--ink-muted)]">
                            El efectivo con -5% está disponible solo con retiro en depósito Flores.
                          </p>
                        )}
                      </fieldset>

                      <Field id="f-notas" label="Notas del pedido (opcional)">
                        <textarea id="f-notas" rows={3} maxLength={200} value={form.notas} onChange={(e) => set("notas", e.target.value)} placeholder="Ej. empresa de transporte, ajustes de colores o talles" className={`${INPUT} border-[var(--border-line)] py-2`} />
                      </Field>

                      <dl className="space-y-1.5 border border-[var(--border-line)] bg-[var(--bg-stone)] p-3.5 text-xs">
                        <div className="flex justify-between"><dt>Envío</dt><dd className="font-mono tabular-nums">{shipping?.label}</dd></div>
                        <div className="flex justify-between"><dt>Destino</dt><dd className="font-mono">CP {form.cp}</dd></div>
                      </dl>
                    </div>
                  )}

                  {step === "done" && receipt && (
                    <div className="border border-[var(--ok-forest)] bg-[var(--ok-soft)] p-4 sm:p-5">
                      <div className="flex items-center gap-2 font-display text-base font-bold text-[var(--ok-forest)]">
                        <CheckCircle size={22} weight="fill" />
                        <span>Pedido Demo Confirmado</span>
                      </div>
                      <p className="font-mono tabular-nums mt-2 text-lg font-bold">{receipt.number}</p>
                      <p className="font-mono text-xs text-[var(--ink-secondary)]">{receipt.date} · Lote reservado 24 hs</p>
                      <p className="font-mono tabular-nums mt-3 text-xl font-bold">{formatARS(receipt.total)}</p>
                      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                        Enviá el detalle por WhatsApp{activePayment === "transferencia" ? " y adjuntá el comprobante de transferencia" : ""} para activar el despacho.
                      </p>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--ok-forest)] px-4 text-sm font-semibold text-[#FAF8F5] hover:bg-[#1C432F]"
                      >
                        <WhatsappLogo size={20} weight="fill" />
                        <span>Enviar pedido mayorista por WhatsApp</span>
                      </a>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(receipt.text);
                              setCopied(true);
                              window.setTimeout(() => setCopied(false), 1600);
                            } catch {
                              /* sin permiso de portapapeles */
                            }
                          }}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-[var(--ink-primary)] text-xs font-semibold"
                        >
                          <Copy size={15} weight="bold" />
                          <span>{copied ? "Copiado" : "Copiar detalle"}</span>
                        </button>
                        <button type="button" onClick={reset} className="inline-flex min-h-11 flex-1 items-center justify-center border border-[var(--ink-primary)] text-xs font-semibold">
                          Nuevo pedido
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {step !== "done" && items.length > 0 && (
              <div className="border-t border-[var(--border-line)] bg-[var(--bg-stone)] px-4 py-3.5 sm:px-5">
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-[var(--ink-secondary)]">
                    <span>Subtotal ({totalGarments} u.)</span>
                    <span className="font-mono tabular-nums">{formatARS(subtotalArs)}</span>
                  </div>
                  {volumeDiscountRate > 0 && (
                    <div className="flex justify-between font-semibold text-[var(--ok-forest)]">
                      <span>Dto. volumen -{Math.round(volumeDiscountRate * 100)}%</span>
                      <span className="font-mono tabular-nums">- {formatARS(volumeDiscountArs)}</span>
                    </div>
                  )}
                  {shipping && (
                    <div className="flex justify-between text-[var(--ink-secondary)]">
                      <span>Envío</span>
                      <span className="font-mono tabular-nums">
                        {shipping.priceArs === null ? "En destino" : shipping.priceArs === 0 ? "Gratis" : formatARS(shippingArs)}
                      </span>
                    </div>
                  )}
                  {cashDiscountArs > 0 && (
                    <div className="flex justify-between font-semibold text-[var(--ok-forest)]">
                      <span>Dto. efectivo -5%</span>
                      <span className="font-mono tabular-nums">- {formatARS(cashDiscountArs)}</span>
                    </div>
                  )}
                  <div className="flex items-baseline justify-between border-t border-[var(--border-line)] pt-2">
                    <span className="font-display text-sm font-bold">Total</span>
                    <span className="font-mono tabular-nums text-xl font-bold">{formatARS(grandTotal)}</span>
                  </div>
                </div>

                <div className="mt-3 flex gap-2">
                  {step !== "cart" && (
                    <button
                      type="button"
                      onClick={() => setStep(step === "pago" ? "envio" : "cart")}
                      className="inline-flex min-h-12 items-center border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-4 text-xs font-semibold"
                    >
                      Volver
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (step === "cart") setStep("envio");
                      else if (step === "envio") {
                        if (validateEnvio()) setStep("pago");
                      } else finalize();
                    }}
                    className="inline-flex min-h-12 flex-1 items-center justify-center bg-[var(--accent)] px-4 text-sm font-semibold uppercase tracking-wider text-[#FAF8F5] transition-transform active:scale-[0.98] hover:bg-[var(--accent-hover)]"
                  >
                    {step === "cart" ? "Iniciar compra" : step === "envio" ? "Siguiente" : "Finalizar (Demo)"}
                  </button>
                  {step === "cart" && (
                    <button type="button" onClick={clearCart} aria-label="Vaciar pedido" className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] hover:text-[var(--accent)]">
                      <Trash size={16} weight="bold" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
