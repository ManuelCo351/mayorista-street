"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Minus,
  Package,
  Plus,
  Ruler,
  Truck,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  CATALOG_PRODUCTS,
  DEMO_WHATSAPP_NUMBER,
  FEATURED_READY_PACKS,
  PACK_OPTIONS,
  formatARS,
  getPackUnitPrice,
  getPackUnits,
} from "@/data/catalog";
import { getShippingOptions } from "@/data/shipping";
import type { PackType, ReadyPackOffer, WholesaleProduct } from "@/types/wholesale";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

function ShippingQuote({ bultos, total }: { bultos: number; total: number }) {
  const [cp, setCp] = useState("");
  const options = getShippingOptions(cp, bultos, total);
  return (
    <div className="border border-[var(--border-line)] bg-[var(--bg-stone)] p-3.5">
      <label
        htmlFor="detail-cp"
        className="font-mono flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-primary)]"
      >
        <Truck size={14} weight="bold" />
        Calculá el costo de envío
      </label>
      <input
        id="detail-cp"
        type="text"
        inputMode="numeric"
        maxLength={4}
        value={cp}
        onChange={(e) => setCp(e.target.value.replace(/\D/g, "").slice(0, 4))}
        placeholder="Código postal (ej. 5000)"
        className="mt-2 min-h-11 w-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 font-mono text-sm focus:border-[var(--ink-primary)] focus:outline-none"
      />
      {options && (
        <ul className="mt-2.5 divide-y divide-[var(--border-line)] border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs">
          {options.map((o) => (
            <li key={o.id} className="flex items-start justify-between gap-3 p-2.5">
              <div>
                <p className="font-semibold text-[var(--ink-primary)]">{o.label}</p>
                <p className="text-[var(--ink-secondary)]">{o.eta}</p>
              </div>
              <span className="font-mono tabular-nums shrink-0 font-semibold text-[var(--ink-primary)]">
                {o.priceArs === null ? "En destino" : o.priceArs === 0 ? "Gratis" : formatARS(o.priceArs)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductBody({ product, onClose }: { product: WholesaleProduct; onClose: () => void }) {
  const { addItem, setDrawerOpen } = useWholesaleCart();
  const [colorIndex, setColorIndex] = useState(0);
  const [packType, setPackType] = useState<PackType>("curva");
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const gallery = [product.packImage, product.singleImage];
  const color = product.colors[colorIndex] ?? product.colors[0];
  const unit = getPackUnitPrice(product.unitPriceArs, packType);
  const units = getPackUnits(packType) * qty;
  const total = unit * units;
  const margin = Math.round(((product.suggestedRetailArs - unit) / unit) * 100);

  const waUrl = `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola! Consulta por ${product.sku} ${product.name}. ¿Podemos ajustar el surtido de colores y talles?`
  )}`;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div>
        <div className="relative aspect-square w-full overflow-hidden border border-[var(--border-line)] bg-[#F5F3EE]">
          <AnimatePresence mode="wait">
            <motion.div
              key={gallery[imgIdx]}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="relative h-full w-full"
            >
              <Image
                src={gallery[imgIdx]}
                alt={`${product.name} ${imgIdx === 0 ? "pack surtido" : "unidad"}`}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                className="object-contain p-3"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {gallery.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setImgIdx(i)}
              aria-label={i === 0 ? "Ver pack surtido" : "Ver unidad"}
              aria-pressed={imgIdx === i}
              className={`relative aspect-[4/3] overflow-hidden border bg-[#F5F3EE] ${
                imgIdx === i ? "border-[var(--ink-primary)]" : "border-[var(--border-line)]"
              }`}
            >
              <Image src={src} alt="" fill sizes="200px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">
          {product.sku} · {product.category}
        </p>
        <h2
          id="detail-title"
          className="font-display mt-1 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
        >
          {product.name}
        </h2>
        <p className="font-mono tabular-nums mt-2 text-xl font-bold text-[var(--accent)]">
          {formatARS(unit)} <span className="text-xs font-normal text-[var(--ink-muted)]">c/u mayorista</span>
        </p>

        <ul className="mt-4 space-y-1.5 text-sm text-[var(--ink-secondary)]">
          <li>• Tela: {product.fabric} ({product.gsmOrWeight}).</li>
          <li>• Calce: {product.fit}.</li>
          <li className="flex items-center gap-1.5">
            <Ruler size={15} weight="bold" className="shrink-0" />
            Talles {product.sizeRange}, etiqueta neutra de taller.
          </li>
          <li>• Surtido de colores y estampas según stock de la semana.</li>
          <li>
            • Sugerido de vidriera {formatARS(product.suggestedRetailArs)} (
            <strong className="text-[var(--ok-forest)]">+{margin}%</strong>).
          </li>
          <li>• {product.stockPacks} curvas listas en depósito Flores.</li>
        </ul>

        <div className="mt-4">
          <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
            Color: <strong className="text-[var(--ink-primary)]">{color.name}</strong>
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {product.colors.map((c, i) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColorIndex(i)}
                aria-label={`Color ${c.name}`}
                aria-pressed={i === colorIndex}
                className={`inline-flex h-11 w-11 items-center justify-center border ${
                  i === colorIndex ? "border-[var(--ink-primary)]" : "border-[var(--border-line)]"
                }`}
              >
                <span className="h-5 w-5 border border-black/20" style={{ backgroundColor: c.hex }} />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {PACK_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPackType(opt.id)}
              aria-pressed={packType === opt.id}
              className={`flex min-h-11 flex-col items-center justify-center border px-1 py-1 text-center ${
                packType === opt.id
                  ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                  : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              <span className="text-[11px] font-semibold">{opt.shortLabel}</span>
              <span className="font-mono text-[10px] opacity-80">
                {opt.units} u.{opt.badge ? ` ${opt.badge}` : ""}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-stone)]">
            <button
              type="button"
              aria-label="Restar bulto"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="inline-flex h-11 w-11 items-center justify-center"
            >
              <Minus size={14} weight="bold" />
            </button>
            <span className="font-mono tabular-nums w-8 text-center text-sm font-semibold">{qty}</span>
            <button
              type="button"
              aria-label="Sumar bulto"
              onClick={() => setQty((q) => Math.min(25, q + 1))}
              className="inline-flex h-11 w-11 items-center justify-center"
            >
              <Plus size={14} weight="bold" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              addItem(product, color.name, color.hex, packType, qty);
              onClose();
              setDrawerOpen(true);
            }}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 bg-[var(--accent)] px-4 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] transition-transform active:scale-[0.98] hover:bg-[var(--accent-hover)]"
          >
            <Package size={16} weight="bold" />
            <span>
              Agregar al pedido · <span className="font-mono tabular-nums">{formatARS(total)}</span>
            </span>
          </button>
        </div>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 border border-[var(--ink-primary)] px-4 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-surface)]"
        >
          <WhatsappLogo size={16} weight="fill" />
          <span>Ajustar el mix por WhatsApp</span>
        </a>

        <div className="mt-4">
          <ShippingQuote bultos={qty} total={total} />
        </div>
      </div>
    </div>
  );
}

function PackBody({ pack, onClose }: { pack: ReadyPackOffer; onClose: () => void }) {
  const { addMultipleItems, setDrawerOpen } = useWholesaleCart();
  const [imgIdx, setImgIdx] = useState(0);
  const gallery = [pack.packImage, pack.detailImage];
  const lines = pack.items.map((it) => {
    const p = CATALOG_PRODUCTS.find((x) => x.id === it.productId);
    return p
      ? `${it.packsCount * getPackUnits(it.packType)} × ${p.name} (${p.colors[it.colorIndex]?.name ?? p.colors[0].name})`
      : "";
  });

  const waUrl = `https://wa.me/${DEMO_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hola! Me interesa "${pack.title}". ¿Podemos ajustar el mix de colores y talles?`
  )}`;

  const addPack = () => {
    const entries = pack.items
      .map((it) => {
        const product = CATALOG_PRODUCTS.find((p) => p.id === it.productId);
        if (!product) return null;
        const c = product.colors[it.colorIndex] ?? product.colors[0];
        return { product, colorName: c.name, colorHex: c.hex, packType: it.packType, packsCount: it.packsCount };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);
    addMultipleItems(entries, `${pack.title} sumado (${pack.totalUnits} u.)`);
    onClose();
    setDrawerOpen(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div>
        <div className="relative aspect-square w-full overflow-hidden border border-[var(--border-line)] bg-[#F5F3EE]">
          <Image
            src={gallery[imgIdx]}
            alt={pack.title}
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            className="object-contain p-3"
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {gallery.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setImgIdx(i)}
              aria-label={i === 0 ? "Ver pack" : "Ver detalle"}
              aria-pressed={imgIdx === i}
              className={`relative aspect-[4/3] overflow-hidden border bg-[#F5F3EE] ${
                imgIdx === i ? "border-[var(--ink-primary)]" : "border-[var(--border-line)]"
              }`}
            >
              <Image src={src} alt="" fill sizes="200px" className="object-contain p-1" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col">
        <p className="font-mono text-[11px] text-[var(--ink-muted)]">{pack.badge}</p>
        <h2
          id="detail-title"
          className="font-display mt-1 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
        >
          {pack.title}
        </h2>
        <p className="font-mono tabular-nums mt-2 text-xl font-bold text-[var(--accent)]">
          {formatARS(pack.packPriceArs)}
        </p>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">{pack.subtitle}</p>

        <p className="font-mono mt-4 text-[11px] font-semibold uppercase text-[var(--ink-muted)]">
          Qué incluye el pack
        </p>
        <ul className="mt-1.5 space-y-1 text-sm text-[var(--ink-secondary)]">
          {lines.map((l) => (
            <li key={l}>• {l}</li>
          ))}
          <li>• Talles {pack.sizeRange}, etiqueta neutra.</li>
          <li>• Surtido de colores según stock de la semana.</li>
          <li>
            • Ganancia estimada de reventa{" "}
            <strong className="font-mono tabular-nums text-[var(--ok-forest)]">
              {formatARS(pack.estimatedRetailArs - pack.packPriceArs)}
            </strong>
            .
          </li>
        </ul>

        <button
          type="button"
          onClick={addPack}
          className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 bg-[var(--accent)] px-4 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] transition-transform active:scale-[0.98] hover:bg-[var(--accent-hover)]"
        >
          <Check size={16} weight="bold" />
          <span>Agregar pack ({pack.totalUnits} u.)</span>
        </button>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 border border-[var(--ink-primary)] px-4 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--bg-surface)]"
        >
          <WhatsappLogo size={16} weight="fill" />
          <span>Ajustar el mix por WhatsApp</span>
        </a>

        <div className="mt-4">
          <ShippingQuote bultos={1} total={pack.packPriceArs} />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailModal() {
  const reducedMotion = useSafeReducedMotion();
  const { detail, closeDetail } = useWholesaleCart();

  useEffect(() => {
    if (!detail) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDetail();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [detail, closeDetail]);

  const content = useMemo(() => {
    if (!detail) return null;
    if (detail.kind === "product") {
      const p = CATALOG_PRODUCTS.find((x) => x.id === detail.id);
      return p ? <ProductBody key={p.id} product={p} onClose={closeDetail} /> : null;
    }
    const pk = FEATURED_READY_PACKS.find((x) => x.id === detail.id);
    return pk ? <PackBody key={pk.id} pack={pk} onClose={closeDetail} /> : null;
  }, [detail, closeDetail]);

  return (
    <AnimatePresence>
      {detail && content && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeDetail}
            className="fixed inset-0 bg-[#181715]/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.98 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 max-h-[92dvh] w-full max-w-4xl overflow-y-auto overscroll-contain border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 sm:p-6"
          >
            <button
              type="button"
              onClick={closeDetail}
              aria-label="Cerrar detalle"
              className="sticky top-0 z-10 float-right inline-flex h-11 w-11 items-center justify-center border border-[var(--border-line)] bg-[var(--bg-surface)] hover:border-[var(--ink-primary)]"
            >
              <X size={18} weight="bold" />
            </button>
            {content}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
