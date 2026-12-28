export interface Product {
  id: string;
  name: string;
  category: "Coffee" | "Non-Coffee" | "Pastry" | "Merch";
  price: number;
  stock: number;
  badge?: string;
  description: string;
  image: string;
}

export interface CartItem extends Product {
  qty: number;
}

export interface Order {
  id: string;
  customerName: string;
  address: string;
  paymentMethod: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
  status: "Menunggu" | "Diproses" | "Selesai";
  createdAt: string;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Caramel Oat Latte",
    category: "Coffee",
    price: 38000,
    stock: 25,
    badge: "Best Seller",
    description: "Espresso lembut berpadu oat milk creamy dan saus caramel buatan rumah.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
  },
  {
    id: "p2",
    name: "Strawberry Matcha Cream",
    category: "Non-Coffee",
    price: 42000,
    stock: 18,
    badge: "Cute Pick",
    description: "Puree stroberi segar di bawah lapisan matcha Jepang dan cloud cream manis.",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=600&q=80",
  },
  {
    id: "p3",
    name: "Butter Croissant Gold",
    category: "Pastry",
    price: 29000,
    stock: 15,
    badge: "Fresh Baked",
    description: "Croissant renyah berlapis mentega Prancis, harum dan lumer di mulut.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
  },
  {
    id: "p4",
    name: "Vanilla Cloud Espresso",
    category: "Coffee",
    price: 36000,
    stock: 20,
    description: "Single shot espresso dengan sentuhan sirup vanilla Madagascar dan cold foam.",
    image: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&q=80",
  },
  {
    id: "p5",
    name: "Rose Lychee Sparkling",
    category: "Non-Coffee",
    price: 34000,
    stock: 22,
    badge: "New",
    description: "Minuman soda segar dengan aroma kelopak mawar dan buah leci manis.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80",
  },
  {
    id: "p6",
    name: "Pastel Ceramic Tumbler",
    category: "Merch",
    price: 145000,
    stock: 10,
    badge: "Limited",
    description: "Tumbler keramik 350ml bernuansa krem gading untuk teman kopi estetikmu.",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80",
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-1001",
    customerName: "Alya Putri",
    address: "Jl. Kemang Raya No. 12, Jakarta Selatan",
    paymentMethod: "QRIS",
    items: [
      { name: "Caramel Oat Latte", qty: 2, price: 38000 },
      { name: "Butter Croissant Gold", qty: 1, price: 29000 },
    ],
    total: 105000,
    status: "Selesai",
    createdAt: "2026-12-27 14:20",
  },
  {
    id: "ORD-1002",
    customerName: "Raka Pratama",
    address: "Jl. Dago No. 88, Bandung",
    paymentMethod: "Transfer Bank",
    items: [
      { name: "Strawberry Matcha Cream", qty: 1, price: 42000 },
      { name: "Pastel Ceramic Tumbler", qty: 1, price: 145000 },
    ],
    total: 187000,
    status: "Diproses",
    createdAt: "2026-12-28 09:45",
  },
];

export const PRODUCTS_KEY = "kopi_gaya_products_v2";
export const ORDERS_KEY = "kopi_gaya_orders_v2";

export function formatRupiah(num: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function loadProducts(): Product[] {
  if (typeof window === "undefined") return INITIAL_PRODUCTS;
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }
}

export function loadOrders(): Order[] {
  if (typeof window === "undefined") return INITIAL_ORDERS;
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: Order[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }
}
