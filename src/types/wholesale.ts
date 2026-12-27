export type ProductCategory =
  | "Todos"
  | "Buzos"
  | "Remeras"
  | "Pantalones"
  | "Camperas"
  | "Conjuntos"
  | "Accesorios";

export type PackType = "curva" | "media" | "bulto8";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface WholesaleProduct {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, "Todos">;
  fabric: string;
  gsmOrWeight: string;
  fit: string;
  sizeRange: string;
  unitPriceArs: number;
  suggestedRetailArs: number;
  stockPacks: number;
  isFastMover?: boolean;
  image: string;
  packImage: string;
  singleImage: string;
  colors: ProductColor[];
}

export interface ReadyPackOffer {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  totalUnits: number;
  sizeRange: string;
  packPriceArs: number;
  estimatedRetailArs: number;
  freeShipping: boolean;
  packImage: string;
  detailImage: string;
  swatches: string[];
  items: {
    productId: string;
    packType: PackType;
    packsCount: number;
    colorIndex: number;
  }[];
}

export interface ResellerReference {
  id: string;
  name: string;
  storeHandle: string;
  cityProvince: string;
  orderLabel: string;
  receivedDate: string;
  quote: string;
  productImage: string;
  unitsOrdered: number;
}

export interface CartLineItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, "Todos">;
  image: string;
  colorName: string;
  colorHex: string;
  packType: PackType;
  packsCount: number;
  unitPriceArs: number;
  unitsPerPack: number;
}

export type DetailTarget =
  | { kind: "product"; id: string }
  | { kind: "pack"; id: string };

export type LogisticsMethod = "retiro_flores" | "expreso_interior" | "correo_andreani";

export interface ComboLineAllocation {
  remerasCurves: number;
  buzosCurves: number;
  pantalonesCurves: number;
  outerwearSetsCurves: number;
}

export interface ComboPreset {
  id: "inicial" | "intermedio" | "local" | "custom";
  label: string;
  subtitle: string;
  allocation: ComboLineAllocation;
}

export interface ConfirmedOrderReceipt {
  receiptNumber: string;
  createdAt: string;
  bayLocation: string;
  buyerName: string;
  cityProvince: string;
  logisticsLabel: string;
  totalGarments: number;
  totalPacks: number;
  discountPercent: number;
  finalTotalArs: number;
  summaryText: string;
}
