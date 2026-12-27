import { FREE_DISPATCH_ARS } from "@/data/catalog";

export type ShippingMethodId =
  | "retiro_flores"
  | "correo_sucursal"
  | "domicilio"
  | "transporte_destino";

export type PaymentMethodId = "transferencia" | "efectivo_deposito";

export const CASH_DISCOUNT_RATE = 0.05;

export const PROVINCES = [
  "Ciudad Autónoma de Buenos Aires",
  "Buenos Aires",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

interface ZoneInfo {
  label: string;
  basePerBultoArs: number;
  eta: string;
}

export function zoneFromCp(rawCp: string): ZoneInfo | null {
  const digits = rawCp.replace(/\D/g, "");
  if (digits.length < 4) return null;
  const n = Number(digits.slice(0, 4));
  if (n >= 1000 && n <= 1499) {
    return { label: "CABA", basePerBultoArs: 8_400, eta: "24 a 48 hs hábiles" };
  }
  if (n >= 1500 && n <= 1999) {
    return { label: "Gran Buenos Aires", basePerBultoArs: 9_900, eta: "24 a 72 hs hábiles" };
  }
  if (n >= 8000 && n <= 9499) {
    return { label: "Patagonia", basePerBultoArs: 15_200, eta: "4 a 7 días hábiles" };
  }
  return { label: "Interior del país", basePerBultoArs: 11_800, eta: "3 a 6 días hábiles" };
}

export interface ShippingOption {
  id: ShippingMethodId;
  group: string;
  label: string;
  detail: string;
  /** null = se abona en destino */
  priceArs: number | null;
  eta: string;
  requiresAddress: boolean;
}

export function getShippingOptions(
  rawCp: string,
  bultos: number,
  orderTotalArs: number
): ShippingOption[] | null {
  const zone = zoneFromCp(rawCp);
  if (!zone) return null;
  const safeBultos = Math.max(1, bultos);
  const domicilioPrice = Math.round((zone.basePerBultoArs * safeBultos) / 10) * 10;
  const terminalFree = orderTotalArs >= FREE_DISPATCH_ARS;

  return [
    {
      id: "domicilio",
      group: "Envío a domicilio",
      label: "Correo Argentino a domicilio",
      detail: `Zona ${zone.label} · entrega en la puerta`,
      priceArs: domicilioPrice,
      eta: zone.eta,
      requiresAddress: true,
    },
    {
      id: "correo_sucursal",
      group: "Retirar en sucursal del correo",
      label: "Envío a sucursal (gratis)",
      detail: `Sucursal más cercana a tu CP · zona ${zone.label}`,
      priceArs: 0,
      eta: zone.eta,
      requiresAddress: true,
    },
    {
      id: "transporte_destino",
      group: "Otros medios de envío",
      label: "Vía Cargo / otro transporte",
      detail: terminalFree
        ? "Flete a terminal en CABA bonificado. Detallá la empresa; el tramo final se abona en destino."
        : "Detallá la empresa en las notas. El envío se abona al retirar en destino.",
      priceArs: null,
      eta: "Despacho en 24 hs",
      requiresAddress: true,
    },
    {
      id: "retiro_flores",
      group: "Retirar en nuestros puntos",
      label: "Depósito Flores (gratis)",
      detail: "Aranguren 2940 · Lun–Vie 07:30–16:30, Sáb 08:00–13:00 · Coordinar por WhatsApp",
      priceArs: 0,
      eta: "Listo en 3 hs",
      requiresAddress: false,
    },
  ];
}

export function getPaymentOptions(shipping: ShippingMethodId | null) {
  const options: {
    id: PaymentMethodId;
    label: string;
    detail: string;
    badge?: string;
  }[] = [
    {
      id: "transferencia",
      label: "Transferencia bancaria",
      detail: "Pasás el comprobante por WhatsApp con el número de pedido. Reservamos el lote 24 hs.",
    },
  ];
  if (shipping === "retiro_flores") {
    options.push({
      id: "efectivo_deposito",
      label: "Efectivo en depósito Flores",
      detail: "Abonás al retirar en mostrador.",
      badge: "-5%",
    });
  }
  return options;
}
