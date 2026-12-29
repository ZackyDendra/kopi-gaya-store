"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Coffee,
  Croissant,
  Heart,
  Package,
  Plus,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { ProductGridSkeleton, ToastBanner } from "@/components/StorefrontUI";
import type { CartItem } from "@/lib/store";

type CategoryFilter = "Semua" | "Coffee" | "Non-Coffee" | "Pastry" | "Merch";

interface DemoProduct {
  id: string;
  name: string;
  category: Exclude<CategoryFilter, "Semua">;
  price: number;
  rating: number;
  reviews: string;
  description: string;
  image: string;
  badge?: "Best Seller" | "New";
  stock: number;
}

const FALLBACK_PRODUCTS: DemoProduct[] = [
  {
    id: "caramel-oat-latte",
    name: "Caramel Oat Latte",
    category: "Coffee",
    price: 35000,
    rating: 4.8,
    reviews: "1.2k",
    description: "Perpaduan kopi dan oat milk yang creamy.",
    image: "/images/caramel-oat-latte.jpg",
    badge: "Best Seller",
    stock: 24,
  },
  {
    id: "strawberry-matcha-cream",
    name: "Strawberry Matcha Cream",
    category: "Non-Coffee",
    price: 38000,
    rating: 4.8,
    reviews: "892",
    description: "Matcha premium dengan cream strawberry.",
    image: "/images/strawberry-matcha.jpg",
    badge: "New",
    stock: 18,
  },
  {
    id: "butter-croissant-gold",
    name: "Butter Croissant Gold",
    category: "Pastry",
    price: 32000,
    rating: 4.9,
    reviews: "780",
    description: "Croissant klasik dengan mentega terbaik.",
    image: "/images/croissant.jpg",
    badge: "Best Seller",
    stock: 4,
  },
  {
    id: "vanilla-cloud-espresso",
    name: "Vanilla Cloud Espresso",
    category: "Coffee",
    price: 36000,
    rating: 4.8,
    reviews: "640",
    description: "Espresso dengan vanilla cream yang lembut.",
    image: "/images/vanilla-espresso.jpg",
    stock: 15,
  },
];

const CATEGORIES: { label: CategoryFilter; icon: React.ElementType }[] = [
  { label: "Semua", icon: Sparkles },
  { label: "Coffee", icon: Coffee },
  { label: "Non-Coffee", icon: Coffee },
  { label: "Pastry", icon: Croissant },
  { label: "Merch", icon: Package },
];

const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2400);
  };

  const filteredProducts = useMemo(() => {
    return FALLBACK_PRODUCTS.filter((p) => {
      const matchCat = category === "Semua" || p.category === category;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [category, searchQuery]);

  const handleAddToCart = (product: DemoProduct) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      const nextItem = {
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        image: product.image,
        description: product.description,
        stock: product.stock,
        qty: 1,
      } as unknown as CartItem;
      return [...prev, nextItem];
    });
    showToast(`${product.name} ditambahkan ke keranjang`);
  };

  const handleUpdateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty } : item))
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleFavorite = (id: string, name: string) => {
    setFavorites((prev) => {
      const next = !prev[id];
      showToast(next ? `${name} disimpan ke favorit` : `${name} dihapus dari favorit`);
      return { ...prev, [id]: next };
    });
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] pb-20 md:pb-12">
      <Navbar
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#321B12]/10 bg-gradient-to-r from-[#E9C6B4]/75 via-[#F7F0E7] to-[#D8B995]/65 p-7 sm:p-12 shadow-sm">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-[#321B12]">
              <Sparkles className="h-3.5 w-3.5 text-[#89927A]" />
              Signature Roastery &amp; Bakery
            </span>
            <h1 className="font-serif-display text-4xl sm:text-6xl font-semibold leading-[1.05] tracking-tight">
              Temukan Ritual Kopi Favoritmu
            </h1>
            <p className="text-sm sm:text-base text-[#321B12]/75 max-w-md">
              Nikmati kopi berkualitas, pastry lezat, dan merchandise eksklusif dengan pengalaman belanja yang hangat.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 rounded-full bg-[#321B12] px-6 py-3 text-sm font-medium text-[#F7F0E7] transition hover:-translate-y-0.5 hover:bg-[#321B12]/90"
              >
                Jelajahi Menu
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-full border border-[#321B12]/25 bg-white/80 px-5 py-3 text-sm font-medium text-[#321B12] transition hover:bg-white"
              >
                Panel Admin
              </Link>
            </div>
          </div>
        </section>

        {/* Filter & Search */}
        <section id="katalog" className="mt-8 space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map(({ label, icon: Icon }) => {
                const active = category === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setCategory(label)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[#321B12] text-[#F7F0E7] shadow-sm"
                        : "border border-[#321B12]/15 bg-white text-[#321B12] hover:bg-[#E9C6B4]/35"
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#321B12]/50" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari menu favorit..."
                className="w-full rounded-full border border-[#321B12]/15 bg-white pl-10 pr-4 py-2 text-sm focus:border-[#321B12] focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product) => {
                const isFav = !!favorites[product.id];
                const isLowStock = product.stock <= 5;
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-3xl border border-[#321B12]/10 bg-white p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-[#F7F0E7]">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        {product.badge && (
                          <span
                            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              product.badge === "New"
                                ? "bg-[#89927A] text-white"
                                : "bg-[#F7F0E7]/95 text-[#321B12]"
                            }`}
                          >
                            {product.badge}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleFavorite(product.id, product.name)}
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#321B12] backdrop-blur transition hover:scale-105"
                          aria-label="Favorit"
                        >
                          <Heart
                            className={`h-4 w-4 ${isFav ? "fill-[#321B12] text-[#321B12]" : ""}`}
                          />
                        </button>
                      </div>

                      <div className="mt-3.5 space-y-1.5 px-1">
                        <span className="inline-block rounded-full bg-[#F7F0E7] px-2.5 py-0.5 text-[11px] font-medium text-[#321B12]/80">
                          {product.category}
                        </span>
                        <h2 className="font-serif-display text-xl font-semibold text-[#321B12]">
                          {product.name}
                        </h2>
                        <p className="line-clamp-2 text-xs text-[#321B12]/65">
                          {product.description}
                        </p>
                        <div className="flex items-center justify-between pt-1 text-xs">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Star className="h-3.5 w-3.5 fill-[#D8B995] text-[#D8B995]" />
                            {product.rating}{" "}
                            <span className="text-[#321B12]/55">({product.reviews})</span>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              isLowStock ? "text-amber-700" : "text-[#89927A]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isLowStock ? "bg-amber-600" : "bg-[#89927A]"
                              }`}
                            />
                            {isLowStock ? `Sisa ${product.stock}` : "Tersedia"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 px-1 pt-2 border-t border-[#321B12]/5">
                      <span className="text-sm font-bold text-[#321B12]">
                        {formatIDR(product.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#321B12] px-4 py-2 text-xs font-medium text-[#F7F0E7] transition hover:bg-[#321B12]/90 active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tambah
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <ToastBanner message={toast} />
    {cartOpen && (
        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onCheckout={() => {
            setCartOpen(false);
            window.location.href = "/checkout";
          }}
        />
      )}
    </div>
  );
}