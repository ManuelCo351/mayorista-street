"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  CATALOG_PRODUCTS,
  FREE_DISPATCH_ARS,
  WHOLESALE_MIN_ARS,
  getPackUnitPrice,
  getPackUnits,
  getVolumeDiscountRate,
} from "@/data/catalog";
import type { CartLineItem, DetailTarget, PackType, WholesaleProduct } from "@/types/wholesale";

interface ToastNotice {
  id: number;
  message: string;
}

interface WholesaleCartContextValue {
  items: CartLineItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  detail: DetailTarget | null;
  openDetail: (target: DetailTarget) => void;
  closeDetail: () => void;
  addItem: (
    product: WholesaleProduct,
    colorName: string,
    colorHex: string,
    packType: PackType,
    packsCount: number
  ) => void;
  addMultipleItems: (
    entries: {
      product: WholesaleProduct;
      colorName: string;
      colorHex: string;
      packType: PackType;
      packsCount: number;
    }[],
    noticeMessage?: string
  ) => void;
  updatePacksCount: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  loadSamplePack: () => void;
  totalPacks: number;
  totalGarments: number;
  subtotalArs: number;
  volumeDiscountRate: number;
  volumeDiscountArs: number;
  finalTotalArs: number;
  minProgressPercent: number;
  freeDispatchProgressPercent: number;
  meetsWholesaleMin: boolean;
  hasFreeDispatch: boolean;
  toast: ToastNotice | null;
}

const STORAGE_KEY = "aranguren2940_wholesale_cart_v1";

const WholesaleCartContext = createContext<WholesaleCartContextValue | null>(null);

export function WholesaleCartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detail, setDetail] = useState<DetailTarget | null>(null);
  const openDetail = useCallback((target: DetailTarget) => setDetail(target), []);
  const closeDetail = useCallback(() => setDetail(null), []);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted cart strictly after mount to avoid SSR hydration mismatch
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLineItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addItem = useCallback(
    (
      product: WholesaleProduct,
      colorName: string,
      colorHex: string,
      packType: PackType,
      packsCount: number
    ) => {
      const safeCount = Math.max(1, Math.min(50, packsCount));
      const key = `${product.id}__${colorName}__${packType}`;
      const unitPriceArs = getPackUnitPrice(product.unitPriceArs, packType);
      const unitsPerPack = getPackUnits(packType);

      setItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, packsCount: item.packsCount + safeCount } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            sku: product.sku,
            name: product.name,
            category: product.category,
            image: product.image,
            colorName,
            colorHex,
            packType,
            packsCount: safeCount,
            unitPriceArs,
            unitsPerPack,
          },
        ];
      });

      showToast(`Sumado: ${safeCount}x ${product.sku} (+${safeCount * unitsPerPack} prendas)`);
    },
    [showToast]
  );

  const addMultipleItems = useCallback(
    (
      entries: {
        product: WholesaleProduct;
        colorName: string;
        colorHex: string;
        packType: PackType;
        packsCount: number;
      }[],
      noticeMessage?: string
    ) => {
      if (entries.length === 0) return;

      setItems((prev) => {
        const next = [...prev];
        for (const entry of entries) {
          if (entry.packsCount <= 0) continue;
          const key = `${entry.product.id}__${entry.colorName}__${entry.packType}`;
          const unitPriceArs = getPackUnitPrice(entry.product.unitPriceArs, entry.packType);
          const unitsPerPack = getPackUnits(entry.packType);
          const idx = next.findIndex((item) => item.key === key);
          if (idx >= 0) {
            next[idx] = {
              ...next[idx],
              packsCount: next[idx].packsCount + entry.packsCount,
            };
          } else {
            next.push({
              key,
              productId: entry.product.id,
              sku: entry.product.sku,
              name: entry.product.name,
              category: entry.product.category,
              image: entry.product.image,
              colorName: entry.colorName,
              colorHex: entry.colorHex,
              packType: entry.packType,
              packsCount: entry.packsCount,
              unitPriceArs,
              unitsPerPack,
            });
          }
        }
        return next;
      });

      showToast(noticeMessage ?? "Combo emprendedor cargado al pedido mayorista");
    },
    [showToast]
  );

  const updatePacksCount = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, packsCount: item.packsCount + delta } : item
        )
        .filter((item) => item.packsCount > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const loadSamplePack = useCallback(() => {
    const hoodie = CATALOG_PRODUCTS[0];
    const tee = CATALOG_PRODUCTS[2];
    const cargo = CATALOG_PRODUCTS[4];
    addMultipleItems(
      [
        {
          product: hoodie,
          colorName: hoodie.colors[0].name,
          colorHex: hoodie.colors[0].hex,
          packType: "curva",
          packsCount: 1,
        },
        {
          product: tee,
          colorName: tee.colors[0].name,
          colorHex: tee.colors[0].hex,
          packType: "curva",
          packsCount: 2,
        },
        {
          product: cargo,
          colorName: cargo.colors[0].name,
          colorHex: cargo.colors[0].hex,
          packType: "curva",
          packsCount: 1,
        },
      ],
      "Pack testigo de 16 prendas cargado al pedido"
    );
  }, [addMultipleItems]);

  const metrics = useMemo(() => {
    const totalPacks = items.reduce((acc, item) => acc + item.packsCount, 0);
    const totalGarments = items.reduce(
      (acc, item) => acc + item.packsCount * item.unitsPerPack,
      0
    );
    const subtotalArs = items.reduce(
      (acc, item) => acc + item.packsCount * item.unitsPerPack * item.unitPriceArs,
      0
    );
    const volumeDiscountRate = getVolumeDiscountRate(totalGarments);
    const volumeDiscountArs = Math.round(subtotalArs * volumeDiscountRate);
    const finalTotalArs = Math.max(0, subtotalArs - volumeDiscountArs);
    const minProgressPercent = Math.min(100, Math.round((finalTotalArs / WHOLESALE_MIN_ARS) * 100));
    const freeDispatchProgressPercent = Math.min(
      100,
      Math.round((finalTotalArs / FREE_DISPATCH_ARS) * 100)
    );

    return {
      totalPacks,
      totalGarments,
      subtotalArs,
      volumeDiscountRate,
      volumeDiscountArs,
      finalTotalArs,
      minProgressPercent,
      freeDispatchProgressPercent,
      meetsWholesaleMin: finalTotalArs >= WHOLESALE_MIN_ARS,
      hasFreeDispatch: finalTotalArs >= FREE_DISPATCH_ARS,
    };
  }, [items]);

  const value: WholesaleCartContextValue = {
    items,
    drawerOpen,
    setDrawerOpen,
    detail,
    openDetail,
    closeDetail,
    addItem,
    addMultipleItems,
    updatePacksCount,
    removeItem,
    clearCart,
    loadSamplePack,
    ...metrics,
    toast,
  };

  return <WholesaleCartContext.Provider value={value}>{children}</WholesaleCartContext.Provider>;
}

export function useWholesaleCart(): WholesaleCartContextValue {
  const ctx = useContext(WholesaleCartContext);
  if (!ctx) {
    throw new Error("useWholesaleCart must be used within WholesaleCartProvider");
  }
  return ctx;
}
