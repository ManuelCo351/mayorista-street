import type {
  ComboPreset,
  LogisticsMethod,
  PackType,
  ProductCategory,
  ReadyPackOffer,
  ResellerReference,
  WholesaleProduct,
} from "@/types/wholesale";

// Constantes públicas de demostración comercial (sin credenciales ni secretos)
export const WHOLESALE_MIN_ARS = 240_000;
export const FREE_DISPATCH_ARS = 480_000;
export const DEMO_WHATSAPP_NUMBER = "5491139402940";

export const CATEGORIES: ProductCategory[] = [
  "Todos",
  "Buzos",
  "Remeras",
  "Pantalones",
  "Camperas",
  "Conjuntos",
  "Accesorios",
];

export const PACK_OPTIONS: {
  id: PackType;
  shortLabel: string;
  fullLabel: string;
  units: number;
  sizes: string;
  priceMultiplier: number;
  badge?: string;
}[] = [
  {
    id: "curva",
    shortLabel: "Curva S-XXL",
    fullLabel: "Curva cerrada S-XXL (4 u.)",
    units: 4,
    sizes: "1S · 1M · 1L · 1XL/XXL",
    priceMultiplier: 1,
  },
  {
    id: "media",
    shortLabel: "Media M-L",
    fullLabel: "Media curva M-L (2 u.)",
    units: 2,
    sizes: "1M · 1L",
    priceMultiplier: 1.06,
    badge: "+6%",
  },
  {
    id: "bulto8",
    shortLabel: "Bulto x8",
    fullLabel: "Bulto cerrado x8 (2 curvas)",
    units: 8,
    sizes: "2S · 2M · 2L · 2XL/XXL",
    priceMultiplier: 0.95,
    badge: "-5%",
  },
];

export const LOGISTICS_OPTIONS: {
  id: LogisticsMethod;
  label: string;
  detail: string;
  eta: string;
}[] = [
  {
    id: "retiro_flores",
    label: "Retiro en Flores",
    detail: "Aranguren 2940, CABA · Mostrador sin fila",
    eta: "Listo en 3 hs",
  },
  {
    id: "expreso_interior",
    label: "Expreso al interior",
    detail: "Vía Cargo, MD Cargas, Crucero o CTC Soldati",
    eta: "Despacho 24 hs",
  },
  {
    id: "correo_andreani",
    label: "Correo Argentino / Andreani",
    detail: "Envío a sucursal o domicilio con guía",
    eta: "48–72 hs hábiles",
  },
];

export const CATALOG_PRODUCTS: WholesaleProduct[] = [
  {
    id: "hoodie-boxy-480",
    sku: "AR-BZ-01",
    name: "Buzo Hoodie Boxy 480 GSM",
    category: "Buzos",
    fabric: "Frisa pesada peinada lavado ácido",
    gsmOrWeight: "480 GSM",
    fit: "Boxy drop-shoulder",
    sizeRange: "S al XXL",
    unitPriceArs: 28_500,
    suggestedRetailArs: 64_000,
    stockPacks: 42,
    isFastMover: true,
    image: "/images/packs/pack-hoodies-x3.jpg",
    packImage: "/images/packs/pack-hoodies-x3.jpg",
    singleImage: "/images/hoodie-boxy-basalto.jpg",
    colors: [
      { name: "Carbón Lavado", hex: "#2A2A2B" },
      { name: "Piedra Crudo", hex: "#D9D4C8" },
      { name: "Oliva Seco", hex: "#4D5543" },
    ],
  },
  {
    id: "crewneck-heavy-440",
    sku: "AR-BZ-02",
    name: "Buzo Heavy Rib Surtido 440 GSM",
    category: "Buzos",
    fabric: "Rústico pesado doble ribete",
    gsmOrWeight: "440 GSM",
    fit: "Oversize cuadrado",
    sizeRange: "S al XXL",
    unitPriceArs: 24_800,
    suggestedRetailArs: 56_000,
    stockPacks: 31,
    image: "/images/packs/pack-crewnecks-x3.jpg",
    packImage: "/images/packs/pack-crewnecks-x3.jpg",
    singleImage: "/images/hoodie-boxy-basalto.jpg",
    colors: [
      { name: "Azul Petróleo", hex: "#2C3A49" },
      { name: "Cemento", hex: "#8B8881" },
      { name: "Chocolate", hex: "#50392B" },
    ],
  },
  {
    id: "remera-boxy-280",
    sku: "AR-RM-01",
    name: "Remera Boxy Heavyweight 280 GSM",
    category: "Remeras",
    fabric: "Jersey 16/1 cardado cuello ancho 3.2 cm",
    gsmOrWeight: "280 GSM",
    fit: "Boxy crop urbano",
    sizeRange: "S al XXXL",
    unitPriceArs: 13_400,
    suggestedRetailArs: 31_000,
    stockPacks: 68,
    isFastMover: true,
    image: "/images/packs/pack-remeras-boxy-x3.jpg",
    packImage: "/images/packs/pack-remeras-boxy-x3.jpg",
    singleImage: "/images/remera-heavy-grafito.jpg",
    colors: [
      { name: "Grafito Desgastado", hex: "#353638" },
      { name: "Blanco Tiza", hex: "#DDD6C7" },
      { name: "Chocolate", hex: "#5C4030" },
    ],
  },
  {
    id: "remera-drop-240",
    sku: "AR-RM-02",
    name: "Remera Oversize Drop-Shoulder 240 GSM",
    category: "Remeras",
    fabric: "Algodón peinado 20/1 pre-encogido",
    gsmOrWeight: "240 GSM",
    fit: "Oversize clásico",
    sizeRange: "S al XXXL",
    unitPriceArs: 12_200,
    suggestedRetailArs: 28_500,
    stockPacks: 54,
    image: "/images/packs/pack-remeras-drop-x3.jpg",
    packImage: "/images/packs/pack-remeras-drop-x3.jpg",
    singleImage: "/images/remera-heavy-grafito.jpg",
    colors: [
      { name: "Crudo Arena", hex: "#DDD5C4" },
      { name: "Verde Musgo", hex: "#445141" },
      { name: "Óxido Lavado", hex: "#8B4229" },
    ],
  },
  {
    id: "cargo-parachute-ripstop",
    sku: "AR-PT-01",
    name: "Pantalón Cargo Parachute Ripstop",
    category: "Pantalones",
    fabric: "Ripstop antidesgarro con tancas en ruedo",
    gsmOrWeight: "260 GSM",
    fit: "Baggy regulable",
    sizeRange: "38 al 48",
    unitPriceArs: 26_900,
    suggestedRetailArs: 62_000,
    stockPacks: 39,
    isFastMover: true,
    image: "/images/packs/pack-cargos-ripstop-x3.jpg",
    packImage: "/images/packs/pack-cargos-ripstop-x3.jpg",
    singleImage: "/images/cargo-parachute-negro.jpg",
    colors: [
      { name: "Negro Táctico", hex: "#222427" },
      { name: "Arena Desierto", hex: "#ABA08B" },
      { name: "Oliva Seco", hex: "#4C5642" },
    ],
  },
  {
    id: "baggy-carpintero-denim",
    sku: "AR-PT-02",
    name: "Baggy Carpintero Ripstop & Denim",
    category: "Pantalones",
    fabric: "Sarga pesada lavado enzimático localizado",
    gsmOrWeight: "13.5 OZ",
    fit: "Baggy recto ancho",
    sizeRange: "38 al 48",
    unitPriceArs: 29_400,
    suggestedRetailArs: 68_000,
    stockPacks: 26,
    image: "/images/packs/pack-baggys-urbano-x3.jpg",
    packImage: "/images/packs/pack-baggys-urbano-x3.jpg",
    singleImage: "/images/cargo-ripstop-arena.jpg",
    colors: [
      { name: "Azul Petróleo", hex: "#2D3C4E" },
      { name: "Cemento", hex: "#8B8881" },
      { name: "Arena", hex: "#B5A992" },
    ],
  },
  {
    id: "wide-sastrero-urbano",
    sku: "AR-PT-03",
    name: "Pantalón Wide Urbano Doble Pinza",
    category: "Pantalones",
    fabric: "Gabardina sastrera pesada caída recta",
    gsmOrWeight: "310 GSM",
    fit: "Wide leg",
    sizeRange: "38 al 48",
    unitPriceArs: 27_600,
    suggestedRetailArs: 63_500,
    stockPacks: 22,
    image: "/images/packs/pack-pantalon-wide-x3.jpg",
    packImage: "/images/packs/pack-pantalon-wide-x3.jpg",
    singleImage: "/images/cargo-parachute-negro.jpg",
    colors: [
      { name: "Carbón", hex: "#232325" },
      { name: "Espresso Oscuro", hex: "#47372D" },
      { name: "Arena Piedra", hex: "#ABA08B" },
    ],
  },
  {
    id: "puffer-cropped-ripstop",
    sku: "AR-CM-01",
    name: "Campera Puffer Cropped Ripstop",
    category: "Camperas",
    fabric: "Micro-ripstop impermeable relleno 320g",
    gsmOrWeight: "320 G",
    fit: "Boxy cropped",
    sizeRange: "S al XXL",
    unitPriceArs: 46_500,
    suggestedRetailArs: 108_000,
    stockPacks: 19,
    isFastMover: true,
    image: "/images/packs/pack-puffers-x3.jpg",
    packImage: "/images/packs/pack-puffers-x3.jpg",
    singleImage: "/images/puffer-ripstop-oliva.jpg",
    colors: [
      { name: "Oliva Militar", hex: "#47503E" },
      { name: "Negro Mate", hex: "#1E1F20" },
      { name: "Piedra Crudo", hex: "#E2DBC9" },
    ],
  },
  {
    id: "chaqueta-workwear-canvas",
    sku: "AR-CM-02",
    name: "Chaqueta Workwear Canvas 14 oz",
    category: "Camperas",
    fabric: "Lona bull pesada cierre metálico YKK",
    gsmOrWeight: "14 OZ",
    fit: "Workwear boxy",
    sizeRange: "S al XXL",
    unitPriceArs: 43_200,
    suggestedRetailArs: 98_000,
    stockPacks: 17,
    image: "/images/packs/pack-workwear-x3.jpg",
    packImage: "/images/packs/pack-workwear-x3.jpg",
    singleImage: "/images/campera-canvas-crudo.jpg",
    colors: [
      { name: "Crudo Natural", hex: "#E4DCCB" },
      { name: "Tabaco Camel", hex: "#B5855A" },
      { name: "Carbón Lavado", hex: "#383A3E" },
    ],
  },
  {
    id: "conjunto-fleece-cargo",
    sku: "AR-CJ-01",
    name: "Pack Conjunto Hoodie + Cargo Ripstop",
    category: "Conjuntos",
    fabric: "Frisa 480 GSM + Ripstop 260 GSM coordinado",
    gsmOrWeight: "SET 2 PZAS",
    fit: "Relaxed full set",
    sizeRange: "S al XXL",
    unitPriceArs: 48_900,
    suggestedRetailArs: 112_000,
    stockPacks: 24,
    image: "/images/packs/combo-buzos-cargos.jpg",
    packImage: "/images/packs/combo-buzos-cargos.jpg",
    singleImage: "/images/look-conjunto-fleece.jpg",
    colors: [
      { name: "Carbón + Negro", hex: "#2A2B2D" },
      { name: "Crudo + Arena", hex: "#B9AF9C" },
    ],
  },
  {
    id: "conjunto-media-estacion",
    sku: "AR-CJ-02",
    name: "Pack Remera Boxy + Cargo Surtido",
    category: "Conjuntos",
    fabric: "Jersey 280 GSM + Ripstop cargo 260 GSM",
    gsmOrWeight: "SET 2 PZAS",
    fit: "Oversize + Baggy",
    sizeRange: "S al XXXL",
    unitPriceArs: 37_800,
    suggestedRetailArs: 86_000,
    stockPacks: 28,
    image: "/images/packs/combo-remeras-cargos.jpg",
    packImage: "/images/packs/combo-remeras-cargos.jpg",
    singleImage: "/images/cargo-ripstop-arena.jpg",
    colors: [
      { name: "Grafito + Arena", hex: "#9E9584" },
      { name: "Chocolate + Negro", hex: "#4D372A" },
    ],
  },
  {
    id: "pack-mostrador-accesorios",
    sku: "AR-AC-01",
    name: "Pack Mostrador Crossbody + Beanies x6",
    category: "Accesorios",
    fabric: "Nylon ripstop + tejido rib pesado surtido",
    gsmOrWeight: "TALLE ÚNICO",
    fit: "Compra impulsiva caja",
    sizeRange: "Único",
    unitPriceArs: 14_600,
    suggestedRetailArs: 34_000,
    stockPacks: 45,
    image: "/images/packs/pack-accesorios-x6.jpg",
    packImage: "/images/packs/pack-accesorios-x6.jpg",
    singleImage: "/images/pack-accesorios-urbano.jpg",
    colors: [
      { name: "Surtido 4 Tonos", hex: "#38393C" },
      { name: "Piedra / Oliva", hex: "#BFB9AB" },
    ],
  },
];

export const FEATURED_READY_PACKS: ReadyPackOffer[] = [
  {
    id: "ready-remeras-cargos-8",
    badge: "MÁS ELEGIDO · ENVÍO GRATIS",
    title: "Pack Emprendedor: 4 Remeras Boxy + 4 Cargos",
    subtitle: "Surtido en 3 colores de alta rotación · Listo para revender",
    totalUnits: 8,
    sizeRange: "S al XXL / 38 al 48",
    packPriceArs: 161_200,
    estimatedRetailArs: 372_000,
    freeShipping: true,
    packImage: "/images/packs/combo-remeras-cargos.jpg",
    detailImage: "/images/remera-heavy-grafito.jpg",
    swatches: ["#353638", "#DDD6C7", "#5C4030", "#ABA08B"],
    items: [
      { productId: "remera-boxy-280", packType: "curva", packsCount: 1, colorIndex: 0 },
      { productId: "cargo-parachute-ripstop", packType: "curva", packsCount: 1, colorIndex: 0 },
    ],
  },
  {
    id: "ready-buzos-baggys-12",
    badge: "INVIERNO FULL · -5% VOL.",
    title: "Pack Invierno: 8 Buzos 480 GSM + 4 Cargos",
    subtitle: "Frisa pesada lavado ácido + Ripstop táctico en curva cerrada",
    totalUnits: 12,
    sizeRange: "S al XXL / 38 al 48",
    packPriceArs: 318_820,
    estimatedRetailArs: 760_000,
    freeShipping: true,
    packImage: "/images/packs/combo-buzos-cargos.jpg",
    detailImage: "/images/hoodie-boxy-basalto.jpg",
    swatches: ["#2A2A2B", "#D9D4C8", "#4D5543", "#222427"],
    items: [
      { productId: "hoodie-boxy-480", packType: "curva", packsCount: 2, colorIndex: 0 },
      { productId: "cargo-parachute-ripstop", packType: "curva", packsCount: 1, colorIndex: 1 },
    ],
  },
  {
    id: "ready-remeras-x12",
    badge: "ROTACIÓN RÁPIDA · ENVÍO GRATIS",
    title: "Pack 12 Remeras Heavy 280 GSM Surtidas",
    subtitle: "3 curvas completas en Grafito, Tiza y Chocolate · Sin CUIT",
    totalUnits: 12,
    sizeRange: "S al XXXL",
    packPriceArs: 152_760,
    estimatedRetailArs: 372_000,
    freeShipping: true,
    packImage: "/images/packs/pack-remeras-boxy-x3.jpg",
    detailImage: "/images/remera-heavy-grafito.jpg",
    swatches: ["#353638", "#DDD6C7", "#5C4030"],
    items: [
      { productId: "remera-boxy-280", packType: "curva", packsCount: 1, colorIndex: 0 },
      { productId: "remera-boxy-280", packType: "curva", packsCount: 1, colorIndex: 1 },
      { productId: "remera-boxy-280", packType: "curva", packsCount: 1, colorIndex: 2 },
    ],
  },
  {
    id: "ready-camperas-workwear-8",
    badge: "ALTO TICKET · ENVÍO GRATIS",
    title: "Pack Vidriera: 4 Puffers + 4 Workwear Canvas",
    subtitle: "Las 2 camperas de mayor margen por unidad para local multimarca",
    totalUnits: 8,
    sizeRange: "S al XXL",
    packPriceArs: 358_800,
    estimatedRetailArs: 824_000,
    freeShipping: true,
    packImage: "/images/packs/pack-workwear-x3.jpg",
    detailImage: "/images/campera-canvas-crudo.jpg",
    swatches: ["#E4DCCB", "#B5855A", "#47503E", "#1E1F20"],
    items: [
      { productId: "puffer-cropped-ripstop", packType: "curva", packsCount: 1, colorIndex: 0 },
      { productId: "chaqueta-workwear-canvas", packType: "curva", packsCount: 1, colorIndex: 0 },
    ],
  },
];

export const RESELLER_REFERENCES: ResellerReference[] = [
  {
    id: "ref-1",
    name: "Lucía Fernández",
    storeHandle: "@sur.indumentaria",
    cityProvince: "Tilisarao, San Luis",
    orderLabel: "Pack 8 Buzos 480 GSM + 4 Cargos",
    receivedDate: "Hace 2 días · Vía Cargo",
    quote:
      "La frisa pesada supera las fotos. Pedimos el martes a la mañana y el jueves ya teníamos el bulto termosellado en terminal. En el primer fin de semana vendimos 9 de las 12 prendas.",
    productImage: "/images/packs/pack-hoodies-x3.jpg",
    unitsOrdered: 12,
  },
  {
    id: "ref-2",
    name: "Ismael Peralta",
    storeHandle: "Distrito Street",
    cityProvince: "Firmat, Santa Fe",
    orderLabel: "Combo Intermedio · 32 prendas (-10%)",
    receivedDate: "Hace 4 días · Expreso CTC",
    quote:
      "Arranqué sin CUIT con un pack de remeras y cargos, ahora repongo todos los meses 30+ prendas. Que vengan con etiqueta neutra nos deja colgarlas directo en el perchero.",
    productImage: "/images/packs/combo-remeras-cargos.jpg",
    unitsOrdered: 32,
  },
  {
    id: "ref-3",
    name: "Valentina Molina",
    storeHandle: "@molina.showroom",
    cityProvince: "Rawson, Chubut",
    orderLabel: "Pack 12 Remeras Heavy + 4 Puffers",
    receivedDate: "Hace 5 días · Correo Argentino",
    quote:
      "Con el envío gratis en el pack emprendedor nos cierra perfecto el margen en el sur. Los talles S al XXL son bien cumplidos, cero devoluciones por talle chico.",
    productImage: "/images/packs/pack-puffers-x3.jpg",
    unitsOrdered: 16,
  },
  {
    id: "ref-4",
    name: "Matías Canelo",
    storeHandle: "Norte Urbano Local",
    cityProvince: "Salta Capital, Salta",
    orderLabel: "Local Completo · 52 prendas (-15%)",
    receivedDate: "Hace 1 semana · Vía Cargo",
    quote:
      "Excelente atención por WhatsApp para ajustar colores del surtido antes de cerrar el bulto. Te mandan foto del fardo pesado y la guía en el mismo día.",
    productImage: "/images/packs/pack-cargos-ripstop-x3.jpg",
    unitsOrdered: 52,
  },
];

export const COMBO_PRESETS: ComboPreset[] = [
  {
    id: "inicial",
    label: "Inicial · 16 prendas",
    subtitle: "Ideal para primer drop online o showroom chico",
    allocation: {
      remerasCurves: 2,
      buzosCurves: 1,
      pantalonesCurves: 1,
      outerwearSetsCurves: 0,
    },
  },
  {
    id: "intermedio",
    label: "Intermedio · 32 prendas",
    subtitle: "Perchero multimarca con rotación semanal y -10%",
    allocation: {
      remerasCurves: 3,
      buzosCurves: 2,
      pantalonesCurves: 2,
      outerwearSetsCurves: 1,
    },
  },
  {
    id: "local",
    label: "Local Completo · 52 prendas",
    subtitle: "Surtido integral de temporada con -15% + expreso bonificado",
    allocation: {
      remerasCurves: 4,
      buzosCurves: 3,
      pantalonesCurves: 3,
      outerwearSetsCurves: 3,
    },
  },
];

export const WHOLESALE_FAQS: { id: string; question: string; answer: string }[] = [
  {
    id: "minimo-compra",
    question: "¿Necesito CUIT o monotributo para comprar mayorista?",
    answer:
      "No. Podés arrancar a revender desde tu primer Pack Emprendedor sin presentar CUIT ni trámites previos. Si ya tenés local habilitado, emitimos Factura A o B con los datos que nos pases al confirmar el remito.",
  },
  {
    id: "talles-etiquetas",
    question: "¿Qué talles traen los packs y vienen con etiqueta neutra?",
    answer:
      "Las remeras y buzos corren en talles amplios reales del S al XXL/XXXL, y los cargos/baggys del 38 al 48. Todas las partidas salen con etiqueta de talle neutra de taller para que exhibas directo en tu local o coloques tu propia marca.",
  },
  {
    id: "despacho-expresos",
    question: "¿Cómo funciona el Envío Gratis en Packs y los despachos a expresos?",
    answer:
      "Los Packs Emprendedores seleccionados incluyen envío bonificado por Correo Argentino a todo el país. Para reposiciones grandes por curva cerrada, despachamos dentro de las 24 hs por Vía Cargo, MD Cargas, Crucero Express o CTC Soldati (flete interno bonificado desde $ 480.000).",
  },
  {
    id: "cambios-fallas",
    question: "¿Qué cobertura tienen ante alguna falla de confección?",
    answer:
      "Cada curva pasa por doble control de costuras, cierres y talles antes del termosellado. Si detectás alguna falla de fabricación dentro de los 15 días de recibido el bulto, reponemos la prenda sin cargo en tu próxima reposición o acreditamos el importe a favor.",
  },
  {
    id: "medios-pago-facturacion",
    question: "¿Qué medios de pago aceptan?",
    answer:
      "Trabajamos con transferencia bancaria (CBU / Alias con acreditación inmediata) y efectivo en nuestro depósito de Flores (con 5% de bonificación adicional por pago billete en mostrador).",
  },
];

export function getPackOption(packType: PackType) {
  return PACK_OPTIONS.find((p) => p.id === packType) ?? PACK_OPTIONS[0];
}

export function getPackUnitPrice(baseUnitPriceArs: number, packType: PackType): number {
  const option = getPackOption(packType);
  return Math.round((baseUnitPriceArs * option.priceMultiplier) / 100) * 100;
}

export function getPackUnits(packType: PackType): number {
  return getPackOption(packType).units;
}

export function getVolumeDiscountRate(totalGarments: number): number {
  if (totalGarments >= 48) return 0.15;
  if (totalGarments >= 24) return 0.1;
  if (totalGarments >= 12) return 0.05;
  return 0;
}

export function formatARS(amount: number): string {
  return `$ ${Math.round(amount).toLocaleString("es-AR")}`;
}

export function sanitizeText(value: string, maxLen = 90): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}
