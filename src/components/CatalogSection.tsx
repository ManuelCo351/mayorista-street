"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Eye,
  MagnifyingGlass,
  Minus,
  Plus,
  Rows,
  SquaresFour,
  X,
} from "@phosphor-icons/react";
import {
  CATALOG_PRODUCTS,
  CATEGORIES,
  PACK_OPTIONS,
  formatARS,
  getPackUnitPrice,
  getPackUnits,
} from "@/data/catalog";
import type { PackType, ProductCategory, WholesaleProduct } from "@/types/wholesale";
import { useWholesaleCart } from "@/context/WholesaleCartContext";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";

type ViewMode = "grid" | "table";

interface ProductControlState {
  colorIndex: number;
  packType: PackType;
  packsCount: number;
  showSingleImage?: boolean;
}

const DEFAULT_CONTROL: ProductControlState = {
  colorIndex: 0,
  packType: "curva",
  packsCount: 1,
  showSingleImage: false,
};

const NON_UNIFORM_DELAYS = [0, 0.045, 0.08, 0.11, 0.135, 0.155];

export function CatalogSection() {
  const reducedMotion = useSafeReducedMotion();
  const { addItem, openDetail } = useWholesaleCart();

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [controlsById, setControlsById] = useState<Record<string, ProductControlState>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const getControl = (productId: string): ProductControlState =>
    controlsById[productId] ?? DEFAULT_CONTROL;

  const updateControl = (productId: string, patch: Partial<ProductControlState>) => {
    setControlsById((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] ?? DEFAULT_CONTROL),
        ...patch,
      },
    }));
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === "Todos" || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.fabric.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleQuickAdd = (product: WholesaleProduct) => {
    const ctrl = getControl(product.id);
    const chosenColor = product.colors[ctrl.colorIndex] ?? product.colors[0];
    addItem(product, chosenColor.name, chosenColor.hex, ctrl.packType, ctrl.packsCount);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1100);
  };

  return (
    <section
      id="catalogo"
      className="scroll-mt-20 border-b border-[var(--border-line)] bg-[var(--bg-stone)] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        {/* Encabezado split */}
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-[var(--border-line)] pb-6 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
              Catálogo Mayorista por Curva
            </h2>
            <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              Alterná cada prenda entre vista Pack Surtido x3 y detalle individual, elegí curva
              cerrada o bulto x8 y sumá en 1 clic.
            </p>
          </div>

          {/* Switch Grilla Visual / Tabla Rápida con layoutId */}
          <div
            role="group"
            aria-label="Modo de visualización del catálogo"
            className="inline-flex self-start border border-[var(--border-line)] bg-[var(--bg-surface)] p-1 lg:self-auto"
          >
            {(
              [
                { id: "grid", label: "Grilla visual", icon: SquaresFour },
                { id: "table", label: "Tabla rápida", icon: Rows },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const active = viewMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setViewMode(mode.id)}
                  aria-pressed={active}
                  className={`relative inline-flex min-h-11 items-center gap-2 px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? "text-[var(--bg-surface)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-view-mode"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-[var(--ink-primary)]"
                    />
                  )}
                  <Icon size={16} weight="bold" className="relative z-10" />
                  <span className="relative z-10">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Barra de categorías + Buscador por SKU */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filtrar por categoría"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              const count =
                category === "Todos"
                  ? CATALOG_PRODUCTS.length
                  : CATALOG_PRODUCTS.filter((p) => p.category === category).length;

              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`relative inline-flex min-h-11 items-center gap-1.5 border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[var(--ink-primary)] text-[var(--bg-surface)]"
                      : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-category-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[var(--ink-primary)]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span className="font-mono tabular-nums relative z-10 text-[11px] opacity-75">
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar por prenda, SKU o tela
            </label>
            <MagnifyingGlass
              size={18}
              weight="bold"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar SKU (AR-BZ-01), prenda o GSM..."
              className="min-h-11 w-full border border-[var(--border-line)] bg-[var(--bg-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--ink-primary)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Limpiar búsqueda"
                className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <X size={16} weight="bold" />
              </button>
            )}
          </div>
        </div>

        {/* Estado vacío */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 border border-[var(--border-line)] bg-[var(--bg-surface)] px-6 py-14 text-center">
            <p className="font-display text-lg font-bold text-[var(--ink-primary)]">
              No encontramos partidas para &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
              Probá buscando por código SKU (ej. AR-BZ-01, AR-PT-01), tipo de tela (Ripstop, 480
              GSM) o restablecé los filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("Todos");
                setSearchQuery("");
              }}
              className="mt-5 inline-flex min-h-11 items-center justify-center border border-[var(--ink-primary)] bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--bg-surface)] transition-transform active:scale-[0.98]"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {viewMode === "grid" ? (
              <motion.div
                key="grid-view"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
              >
                {filteredProducts.map((product, index) => {
                  const ctrl = getControl(product.id);
                  const chosenColor = product.colors[ctrl.colorIndex] ?? product.colors[0];
                  const unitPrice = getPackUnitPrice(product.unitPriceArs, ctrl.packType);
                  const unitsPerPack = getPackUnits(ctrl.packType);
                  const totalGarments = unitsPerPack * ctrl.packsCount;
                  const packTotal = unitPrice * totalGarments;
                  const marginPct = Math.round(
                    ((product.suggestedRetailArs - unitPrice) / unitPrice) * 100
                  );
                  const isAdded = recentlyAddedId === product.id;
                  const showSingle = Boolean(ctrl.showSingleImage);
                  const stockRatio = Math.min(1, Math.max(0.24, product.stockPacks / 70));

                  return (
                    <motion.article
                      key={product.id}
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{
                        duration: 0.4,
                        delay: reducedMotion
                          ? 0
                          : NON_UNIFORM_DELAYS[Math.min(index, NON_UNIFORM_DELAYS.length - 1)],
                        ease: [0.23, 1, 0.32, 1],
                      }}
                      className="group flex flex-col border border-[var(--border-line)] bg-[var(--bg-surface)] transition-colors duration-200 hover:border-[var(--ink-primary)]"
                    >
                      {/* Imagen Pack x3 con toggle a Vista Individual */}
                      <div className="relative aspect-[4/3.5] w-full overflow-hidden border-b border-[var(--border-line)] bg-[#F5F3EE]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={showSingle ? "single" : "pack"}
                            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.985 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.015 }}
                            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                            className="relative h-full w-full"
                          >
                            <Image
                              src={showSingle ? product.singleImage : product.packImage}
                              alt={`${product.name} — ${showSingle ? "vista individual" : "pack surtido"}`}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                              className="object-contain p-2 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                            />
                          </motion.div>
                        </AnimatePresence>

                        <button
                          type="button"
                          onClick={() => openDetail({ kind: "product", id: product.id })}
                          aria-label={`Ver detalle de ${product.name}`}
                          className="absolute inset-0 cursor-pointer"
                        />

                        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                          <span className="border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--ink-primary)]">
                            {product.sku}
                          </span>
                          <span className="border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-2 py-1 font-mono text-[11px] text-[var(--ink-secondary)]">
                            {product.sizeRange}
                          </span>
                        </div>

                        <span className="absolute right-3 top-3 bg-[var(--ok-soft)] px-2 py-1 font-mono tabular-nums text-[11px] font-semibold text-[var(--ok-forest)]">
                          +{marginPct}%
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateControl(product.id, { showSingleImage: !showSingle })
                          }
                          aria-label={`Cambiar foto de ${product.name}`}
                          className="absolute bottom-2.5 right-2.5 inline-flex min-h-9 items-center gap-1.5 border border-[var(--border-line)] bg-[var(--bg-surface)]/95 px-2.5 text-[11px] font-semibold text-[var(--ink-primary)] backdrop-blur-sm transition-colors hover:border-[var(--ink-primary)]"
                        >
                          <Eye size={13} weight="bold" />
                          <span>{showSingle ? "Pack x3" : "Unidad"}</span>
                        </button>
                      </div>

                      {/* Cuerpo y controles mayoristas directos */}
                      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-lg font-bold leading-snug text-[var(--ink-primary)]">
                              <button
                                type="button"
                                onClick={() => openDetail({ kind: "product", id: product.id })}
                                className="min-h-11 text-left underline-offset-4 hover:underline"
                              >
                                {product.name}
                              </button>
                            </h3>
                          </div>
                          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                            {product.fabric} · {product.gsmOrWeight}
                          </p>

                          {/* Indicador animado de stock en depósito */}
                          <div className="mt-3">
                            <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                              <span>Stock depósito Flores</span>
                              <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                                {product.stockPacks} curvas listas
                              </span>
                            </div>
                            <div className="mt-1 h-1 w-full overflow-hidden bg-[var(--bg-panel)]">
                              <motion.div
                                initial={reducedMotion ? { scaleX: stockRatio } : { scaleX: 0 }}
                                whileInView={{ scaleX: stockRatio }}
                                viewport={{ once: true, amount: 0.5 }}
                                transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
                                className="h-full w-full origin-left bg-[var(--ink-primary)]"
                              />
                            </div>
                          </div>

                          {/* Selector de Color */}
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono uppercase text-[var(--ink-muted)]">
                                Color
                              </span>
                              <span className="font-medium text-[var(--ink-primary)]">
                                {chosenColor.name}
                              </span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-2">
                              {product.colors.map((c, cIdx) => {
                                const active = cIdx === ctrl.colorIndex;
                                return (
                                  <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => updateControl(product.id, { colorIndex: cIdx })}
                                    aria-label={`Seleccionar color ${c.name} para ${product.name}`}
                                    aria-pressed={active}
                                    className={`inline-flex min-h-11 items-center gap-2 border px-2.5 text-xs transition-colors ${
                                      active
                                        ? "border-[var(--ink-primary)] bg-[var(--bg-panel)] font-semibold text-[var(--ink-primary)]"
                                        : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]"
                                    }`}
                                  >
                                    <span
                                      className="h-3.5 w-3.5 shrink-0 border border-black/20"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                    <span className="max-w-[96px] truncate">{c.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Selector de Formato de Curva */}
                          <div className="mt-4">
                            <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                              Formato de curva
                            </span>
                            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                              {PACK_OPTIONS.map((opt) => {
                                const active = ctrl.packType === opt.id;
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => updateControl(product.id, { packType: opt.id })}
                                    aria-pressed={active}
                                    className={`flex min-h-11 flex-col items-center justify-center border px-1.5 py-1 text-center transition-colors ${
                                      active
                                        ? "border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                                        : "border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-secondary)]"
                                    }`}
                                  >
                                    <span className="text-[11px] font-semibold leading-tight">
                                      {opt.shortLabel}
                                    </span>
                                    <span className="font-mono text-[10px] opacity-80">
                                      {opt.units} u.{opt.badge ? ` ${opt.badge}` : ""}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Bloque de precios + stepper + Sumar curva */}
                        <div className="mt-5 border-t border-[var(--border-line)] pt-4">
                          <div className="flex items-end justify-between gap-2 font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                                Unitario mayorista
                              </span>
                              <span className="text-base font-semibold text-[var(--ink-primary)]">
                                {formatARS(unitPrice)}
                              </span>
                              <span className="ml-2 text-[11px] text-[var(--ink-muted)]">
                                Sug. {formatARS(product.suggestedRetailArs)}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="block text-[10px] uppercase text-[var(--ink-muted)]">
                                Total ({totalGarments} u.)
                              </span>
                              <span className="text-base font-bold text-[var(--accent)]">
                                {formatARS(packTotal)}
                              </span>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-stone)]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateControl(product.id, {
                                    packsCount: Math.max(1, ctrl.packsCount - 1),
                                  })
                                }
                                aria-label={`Restar bulto de ${product.name}`}
                                className="inline-flex h-11 w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-panel)]"
                              >
                                <Minus size={14} weight="bold" />
                              </button>
                              <span className="font-mono tabular-nums w-8 text-center text-sm font-semibold">
                                {ctrl.packsCount}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateControl(product.id, {
                                    packsCount: Math.min(25, ctrl.packsCount + 1),
                                  })
                                }
                                aria-label={`Sumar bulto de ${product.name}`}
                                className="inline-flex h-11 w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-panel)]"
                              >
                                <Plus size={14} weight="bold" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleQuickAdd(product)}
                              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 px-4 text-xs font-semibold uppercase tracking-wider transition-all duration-150 active:scale-[0.98] ${
                                isAdded
                                  ? "bg-[var(--ok-forest)] text-[#FAF8F5]"
                                  : "bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[var(--accent)]"
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check size={16} weight="bold" />
                                  <span>Sumado +{totalGarments} u.</span>
                                </>
                              ) : (
                                <span>Sumar curva</span>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div
                key="table-view"
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="mt-8 border border-[var(--border-line)] bg-[var(--bg-surface)]"
              >
                {/* Tabla Desktop B2B */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[var(--border-line)] bg-[var(--bg-panel)] font-mono text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                        <th className="px-4 py-3">SKU / Prenda</th>
                        <th className="px-3 py-3">Color</th>
                        <th className="px-3 py-3">Curva / Pack</th>
                        <th className="px-3 py-3">Bultos</th>
                        <th className="px-3 py-3 text-right">Unitario</th>
                        <th className="px-3 py-3 text-right">Total Pack</th>
                        <th className="px-4 py-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-line)]">
                      {filteredProducts.map((product) => {
                        const ctrl = getControl(product.id);
                        const chosenColor = product.colors[ctrl.colorIndex] ?? product.colors[0];
                        const unitPrice = getPackUnitPrice(product.unitPriceArs, ctrl.packType);
                        const unitsPerPack = getPackUnits(ctrl.packType);
                        const totalGarments = unitsPerPack * ctrl.packsCount;
                        const packTotal = unitPrice * totalGarments;
                        const isAdded = recentlyAddedId === product.id;

                        return (
                          <tr key={product.id} className="hover:bg-[var(--bg-stone)]/50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-[var(--border-line)] bg-[#F5F3EE]">
                                  <Image
                                    src={product.packImage}
                                    alt={product.name}
                                    fill
                                    sizes="48px"
                                    className="object-contain p-0.5"
                                  />
                                </div>
                                <div>
                                  <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
                                    {product.sku} · {product.sizeRange}
                                  </span>
                                  <p className="font-display text-sm font-bold text-[var(--ink-primary)]">
                                    {product.name}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-3 py-3">
                              <select
                                aria-label={`Color para ${product.name}`}
                                value={ctrl.colorIndex}
                                onChange={(e) =>
                                  updateControl(product.id, {
                                    colorIndex: Number(e.target.value),
                                  })
                                }
                                className="compact-desktop min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-2.5 text-xs font-medium text-[var(--ink-primary)]"
                              >
                                {product.colors.map((c, i) => (
                                  <option key={c.name} value={i}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-3 py-3">
                              <select
                                aria-label={`Formato de curva para ${product.name}`}
                                value={ctrl.packType}
                                onChange={(e) =>
                                  updateControl(product.id, {
                                    packType: e.target.value as PackType,
                                  })
                                }
                                className="compact-desktop min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-2.5 text-xs font-medium text-[var(--ink-primary)]"
                              >
                                {PACK_OPTIONS.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.shortLabel} ({opt.units} u.)
                                    {opt.badge ? ` ${opt.badge}` : ""}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="px-3 py-3">
                              <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-stone)]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateControl(product.id, {
                                      packsCount: Math.max(1, ctrl.packsCount - 1),
                                    })
                                  }
                                  aria-label={`Restar bulto de ${product.name}`}
                                  className="inline-flex h-11 w-10 items-center justify-center hover:bg-[var(--bg-panel)]"
                                >
                                  <Minus size={13} weight="bold" />
                                </button>
                                <span className="font-mono tabular-nums w-8 text-center text-xs font-semibold">
                                  {ctrl.packsCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateControl(product.id, {
                                      packsCount: Math.min(25, ctrl.packsCount + 1),
                                    })
                                  }
                                  aria-label={`Sumar bulto de ${product.name}`}
                                  className="inline-flex h-11 w-10 items-center justify-center hover:bg-[var(--bg-panel)]"
                                >
                                  <Plus size={13} weight="bold" />
                                </button>
                              </div>
                            </td>

                            <td className="px-3 py-3 text-right font-mono tabular-nums text-xs font-medium text-[var(--ink-primary)]">
                              {formatARS(unitPrice)}
                              <span className="block text-[10px] text-[var(--ink-muted)]">
                                {chosenColor.name}
                              </span>
                            </td>

                            <td className="px-3 py-3 text-right font-mono tabular-nums text-sm font-bold text-[var(--accent)]">
                              {formatARS(packTotal)}
                              <span className="block text-[10px] font-normal text-[var(--ink-muted)]">
                                {totalGarments} prendas
                              </span>
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(product)}
                                className={`inline-flex min-h-11 items-center justify-center gap-1.5 px-4 text-xs font-semibold uppercase tracking-wider transition-all active:scale-[0.98] ${
                                  isAdded
                                    ? "bg-[var(--ok-forest)] text-[#FAF8F5]"
                                    : "bg-[var(--ink-primary)] text-[var(--bg-surface)] hover:bg-[var(--accent)]"
                                }`}
                              >
                                {isAdded ? (
                                  <>
                                    <Check size={14} weight="bold" />
                                    <span>Listo</span>
                                  </>
                                ) : (
                                  <span>Sumar</span>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Lista compacta Mobile para vista tabla (0 overflow horizontal) */}
                <div className="divide-y divide-[var(--border-line)] lg:hidden">
                  {filteredProducts.map((product) => {
                    const ctrl = getControl(product.id);
                    const unitPrice = getPackUnitPrice(product.unitPriceArs, ctrl.packType);
                    const totalGarments = getPackUnits(ctrl.packType) * ctrl.packsCount;
                    const packTotal = unitPrice * totalGarments;
                    const isAdded = recentlyAddedId === product.id;

                    return (
                      <div key={product.id} className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
                              {product.sku} · {product.sizeRange}
                            </span>
                            <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">
                              {product.name}
                            </h3>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <span className="block text-sm font-bold text-[var(--accent)]">
                              {formatARS(packTotal)}
                            </span>
                            <span className="text-[11px] text-[var(--ink-muted)]">
                              {formatARS(unitPrice)} c/u
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <select
                            aria-label={`Color para ${product.name}`}
                            value={ctrl.colorIndex}
                            onChange={(e) =>
                              updateControl(product.id, { colorIndex: Number(e.target.value) })
                            }
                            className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-2.5 text-sm"
                          >
                            {product.colors.map((c, i) => (
                              <option key={c.name} value={i}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <select
                            aria-label={`Formato de curva para ${product.name}`}
                            value={ctrl.packType}
                            onChange={(e) =>
                              updateControl(product.id, {
                                packType: e.target.value as PackType,
                              })
                            }
                            className="min-h-11 border border-[var(--border-line)] bg-[var(--bg-stone)] px-2.5 text-sm"
                          >
                            {PACK_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.shortLabel} ({opt.units} u.)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="mt-2.5 flex items-center gap-2">
                          <div className="inline-flex items-center border border-[var(--border-line)] bg-[var(--bg-stone)]">
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(product.id, {
                                  packsCount: Math.max(1, ctrl.packsCount - 1),
                                })
                              }
                              aria-label={`Restar bulto de ${product.name}`}
                              className="inline-flex h-11 w-11 items-center justify-center"
                            >
                              <Minus size={14} weight="bold" />
                            </button>
                            <span className="font-mono tabular-nums w-8 text-center text-sm font-semibold">
                              {ctrl.packsCount}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateControl(product.id, {
                                  packsCount: Math.min(25, ctrl.packsCount + 1),
                                })
                              }
                              aria-label={`Sumar bulto de ${product.name}`}
                              className="inline-flex h-11 w-11 items-center justify-center"
                            >
                              <Plus size={14} weight="bold" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 px-4 text-xs font-semibold uppercase tracking-wider ${
                              isAdded
                                ? "bg-[var(--ok-forest)] text-[#FAF8F5]"
                                : "bg-[var(--ink-primary)] text-[var(--bg-surface)]"
                            }`}
                          >
                            {isAdded ? "Sumado" : `Sumar (${totalGarments} u.)`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
