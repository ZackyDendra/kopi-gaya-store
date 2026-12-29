"use client";

import {
  INITIAL_ORDERS,
  loadOrders,
  ORDERS_KEY,
  saveOrders,
  type CartItem,
  type Order,
} from "@/lib/store";
import { getSessionUser } from "@/lib/auth";

export type CafeOrderType = "Dine-in" | "Pickup";
export type CafePaymentMethod = "QRIS" | "E-Wallet" | "Tunai Kasir";
export type CafeOrderStatus = "Menunggu" | "Diproses" | "Siap Diambil" | "Selesai";

export interface RawMaterial {
  id: string;
  name: string;
  unit: "ml" | "gr" | "pcs";
  initialStock: number;
  used: number;
  minThreshold: number;
}

export interface RecipeItem {
  materialId: string;
  amount: number;
}

export interface StoredOrder {
  id: string;
  customer: string;
  customerName: string;
  date: string;
  total: number;
  status: string;
  itemsCount?: number;
  orderType?: CafeOrderType;
  tableOrNote?: string;
  paymentMethod?: CafePaymentMethod;
  createdAt?: string;
  itemsSummary?: string;
}

const MATERIALS_KEY = "kopi_gaya_materials_v1";

export const INITIAL_MATERIALS: RawMaterial[] = [
  { id: "milk", name: "Susu UHT Full Cream", unit: "ml", initialStock: 10000, used: 3450, minThreshold: 1500 },
  { id: "creamer", name: "Creamer Kental Manis", unit: "ml", initialStock: 3000, used: 2620, minThreshold: 500 },
  { id: "beans", name: "Biji Kopi / Espresso", unit: "gr", initialStock: 2000, used: 720, minThreshold: 400 },
  { id: "palm_sugar", name: "Sirup Gula Aren", unit: "ml", initialStock: 2500, used: 950, minThreshold: 500 },
  { id: "matcha", name: "Bubuk Matcha", unit: "gr", initialStock: 1000, used: 320, minThreshold: 200 },
  { id: "butter", name: "Butter Pastry", unit: "gr", initialStock: 1500, used: 600, minThreshold: 300 },
  { id: "cup", name: "Cup & Lid", unit: "pcs", initialStock: 500, used: 180, minThreshold: 80 },
];

export function getRecipeForItem(item: CartItem): RecipeItem[] {
  const name = (item.name || "").toLowerCase();
  const cat = (item.category || "").toLowerCase();

  if (cat.includes("pastry") || name.includes("croissant")) {
    return [
      { materialId: "butter", amount: 65 },
      { materialId: "cup", amount: 1 },
    ];
  }
  if (cat.includes("merch")) {
    return [{ materialId: "cup", amount: 1 }];
  }
  if (name.includes("matcha") || cat.includes("non")) {
    return [
      { materialId: "milk", amount: 180 },
      { materialId: "creamer", amount: 25 },
      { materialId: "matcha", amount: 12 },
      { materialId: "cup", amount: 1 },
    ];
  }
  return [
    { materialId: "beans", amount: 18 },
    { materialId: "milk", amount: 160 },
    {
      materialId: "palm_sugar",
      amount: name.includes("gula aren") || name.includes("caramel") ? 25 : 10,
    },
    { materialId: "cup", amount: 1 },
  ];
}

export function loadMaterials(): RawMaterial[] {
  if (typeof window === "undefined") return INITIAL_MATERIALS;
  try {
    const raw = window.localStorage.getItem(MATERIALS_KEY);
    if (!raw) {
      window.localStorage.setItem(MATERIALS_KEY, JSON.stringify(INITIAL_MATERIALS));
      return INITIAL_MATERIALS;
    }
    const parsed = JSON.parse(raw) as RawMaterial[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MATERIALS;
  } catch {
    return INITIAL_MATERIALS;
  }
}

export function saveMaterials(materials: RawMaterial[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MATERIALS_KEY, JSON.stringify(materials));
}

function normalizeOrder(raw: unknown): StoredOrder {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const customerName =
    String(obj.customerName || obj.customer || "Pelanggan").trim() || "Pelanggan";
  return {
    id: String(obj.id || `INV-${Date.now()}`),
    customer: customerName,
    customerName,
    date: String(obj.date || ""),
    total: Number(obj.total || 0),
    status: String(obj.status || "Menunggu"),
    itemsCount: typeof obj.itemsCount === "number" ? obj.itemsCount : undefined,
    orderType:
      obj.orderType === "Pickup" || obj.orderType === "Dine-in"
        ? obj.orderType
        : undefined,
    tableOrNote: typeof obj.tableOrNote === "string" ? obj.tableOrNote : undefined,
    paymentMethod:
      obj.paymentMethod === "QRIS" ||
      obj.paymentMethod === "E-Wallet" ||
      obj.paymentMethod === "Tunai Kasir"
        ? obj.paymentMethod
        : undefined,
    createdAt: typeof obj.createdAt === "string" ? obj.createdAt : undefined,
    itemsSummary: typeof obj.itemsSummary === "string" ? obj.itemsSummary : undefined,
  };
}

export function loadStoredOrders(): StoredOrder[] {
  if (typeof window === "undefined") {
    return INITIAL_ORDERS.map(normalizeOrder);
  }
  const orders = loadOrders();
  const source = Array.isArray(orders) && orders.length > 0 ? orders : INITIAL_ORDERS;
  return source.map(normalizeOrder);
}

export function updateOrderStatus(orderId: string, status: CafeOrderStatus): StoredOrder[] {
  const orders = loadStoredOrders();
  const nextOrders = orders.map((order) =>
    order.id === orderId ? { ...order, status } : order
  );
  saveOrders(nextOrders as unknown as Order[]);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(nextOrders));
  }
  return nextOrders;
}

export function submitCafeOrder(params: {
  items: CartItem[];
  customerName?: string;
  orderType: CafeOrderType;
  tableOrNote?: string;
  paymentMethod: CafePaymentMethod;
}): { order: StoredOrder; materials: RawMaterial[] } {
  const session = getSessionUser();
  const finalCustomerName =
    (params.customerName || "").trim() || session?.name || "Pelanggan";

  const total = params.items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0
  );
  const itemsCount = params.items.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty || 1)),
    0
  );

  const currentMaterials = loadMaterials();
  const usageMap = new Map<string, number>();

  for (const item of params.items) {
    const qty = Math.max(1, Number(item.qty || 1));
    for (const recipe of getRecipeForItem(item)) {
      usageMap.set(
        recipe.materialId,
        (usageMap.get(recipe.materialId) || 0) + recipe.amount * qty
      );
    }
  }

  const nextMaterials = currentMaterials.map((mat) => {
    const addUsed = usageMap.get(mat.id) || 0;
    const nextUsed = Math.min(mat.initialStock, mat.used + addUsed);
    return { ...mat, used: nextUsed };
  });
  saveMaterials(nextMaterials);

  const existingOrders = loadStoredOrders();
  const nextNumber = 2488 + existingOrders.length;
  const now = new Date();
  const formattedDate = now.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const newOrder: StoredOrder = {
    id: `INV-${nextNumber}`,
    customer: finalCustomerName,
    customerName: finalCustomerName,
    date: formattedDate,
    createdAt: now.toISOString(),
    total,
    itemsCount,
    status: params.paymentMethod === "Tunai Kasir" ? "Menunggu" : "Diproses",
    orderType: params.orderType,
    tableOrNote:
      (params.tableOrNote || "").trim() ||
      (params.orderType === "Dine-in" ? "Meja 01" : "Ambil di Bar"),
    paymentMethod: params.paymentMethod,
    itemsSummary: params.items.map((i) => `${i.name} x${i.qty}`).join(", "),
  };

  const updatedOrders = [newOrder, ...existingOrders];
  saveOrders(updatedOrders as unknown as Order[]);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
  }

  return { order: newOrder, materials: nextMaterials };
}