"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coffee,
  Croissant,
  Heart,
  LogOut,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import AuthModal from "@/components/AuthModal";
import OrderTrackingModal from "@/components/OrderTrackingModal";
import { ProductGridSkeleton, ToastBanner } from "@/components/StorefrontUI";
import {
  INITIAL_PRODUCTS,
  loadProducts,
  type CartItem,
  type Product,
} from "@/lib/store";
import { getSessionUser, logoutUser, type AuthUser } from "@/lib/auth";
import { loadStoredOrders, type StoredOrder } from "@/lib/inventory";

type CategoryFilter = "Semua" | "Coffee" | "Non-Coffee" | "Pastry" | "Merch";

const CART_STORAGE_KEY = "kopi_gaya_cart_v1";

const HERO_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1600&q=80",
    alt: "Iced coffee dan croissant di meja kayu hangat",
  },
  {
    src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=80",
    alt: "Latte art di cangkir keramik",
  },
  {
    src: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1600&q=80",
    alt: "Butter croissant segar untuk sarapan",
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

function normalizeCategory(raw: string | undefined): Exclude<CategoryFilter, "Semua"> {
  const val = (raw || "").toLowerCase();
  if (val.includes("pastry") || val.includes("croissant")) return "Pastry";
  if (val.includes("merch")) return "Merch";
  if (val.includes("non") || val.includes("matcha") || val.includes("tea")) return "Non-Coffee";
  return "Coffee";
}

export default function HomePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroBroken, setHeroBroken] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const loaded = loadProducts();
    setProducts(Array.isArray(loaded) && loaded.length > 0 ? loaded : INITIAL_PRODUCTS);
    setUser(getSessionUser());
    setOrders(loadStoredOrders());
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2400);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const cat = normalizeCategory(p.category);
      const matchCat = category === "Semua" || cat === category;
      const q = searchQuery.trim().toLowerCase();
      const desc = (p.description || "").toLowerCase();
      const matchSearch = !q || p.name.toLowerCase().includes(q) || desc.includes(q);
      return matchCat && matchSearch;
    });
  }, [products, category, searchQuery]);

  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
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

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    showToast("Berhasil keluar dari akun");
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
  const currentHero = HERO_SLIDES[heroIdx];

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] pb-20 md:pb-12">
      <Navbar
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {/* Session Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#321B12]/10 bg-white/85 px-4 py-2.5 text-xs">
          {user ? (
            <div className="flex items-center gap-2">
              {user.role === "admin" ? (
                <ShieldCheck className="h-4 w-4 text-[#89927A]" />
              ) : (
                <User className="h-4 w-4 text-[#321B12]" />
              )}
              <span>
                Masuk sebagai <strong>{user.name}</strong> (
                {user.role === "admin" ? "Admin" : "Customer"})
              </span>
            </div>
          ) : (
            <span className="text-[#321B12]/70">
              Belum login — masuk sebagai <strong>Customer</strong> atau <strong>Admin</strong>.
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOrders(loadStoredOrders());
                setTrackingOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#321B12]/20 bg-[#F7F0E7] px-3 py-1 font-medium hover:bg-[#E9C6B4]/40"
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Lacak Pesanan
            </button>

            {user ? (
              <>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="rounded-full bg-[#321B12] px-3 py-1 font-medium text-[#F7F0E7]"
                  >
                    Dashboard Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-full border border-[#321B12]/20 px-3 py-1 font-medium hover:bg-[#F7F0E7]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="rounded-full bg-[#321B12] px-3.5 py-1 font-medium text-[#F7F0E7] hover:bg-[#321B12]/90"
              >
                Login / Register
              </button>
            )}
          </div>
        </div>

        {/* Hero Banner dengan Foto Live */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#321B12]/10 bg-gradient-to-r from-[#E9C6B4] via-[#F7F0E7] to-[#D8B995] min-h-[340px] sm:min-h-[420px] flex items-center shadow-sm">
          {!heroBroken[heroIdx] && (
            <img
              key={currentHero.src}
              src={currentHero.src}
              alt={currentHero.alt}
              onError={() => setHeroBroken((prev) => ({ ...prev, [heroIdx]: true }))}
              className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 scale-[1.01]"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#F7F0E7]/95 via-[#F7F0E7]/75 to-[#321B12]/20" />

          <div className="relative z-10 max-w-xl space-y-4 p-7 sm:p-12">
            <h1 className="font-serif-display text-4xl sm:text-6xl font-semibold leading-[1.04] tracking-tight text-[#321B12]">
              Temukan Ritual Kopi Favoritmu
            </h1>
            <p className="text-sm sm:text-base text-[#321B12]/80 max-w-md">
              Nikmati kopi berkualitas, pastry lezat, dan merchandise eksklusif hanya di Kopi &amp; Gaya.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#katalog"
                className="inline-flex items-center gap-2 rounded-full bg-[#321B12] px-6 py-3 text-sm font-medium text-[#F7F0E7] transition hover:-translate-y-0.5 hover:bg-[#321B12]/90"
              >
                Jelajahi Menu
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#katalog"
                className="text-sm font-medium text-[#321B12] underline underline-offset-4 hover:opacity-75"
              >
                Cerita Kami
              </a>
            </div>
          </div>

          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setHeroIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === heroIdx ? "w-5 bg-[#321B12]" : "w-2 bg-[#321B12]/35"
                }`}
              />
            ))}
          </div>

          <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setHeroIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Foto sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#321B12] shadow hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Foto berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#321B12] shadow hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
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
                const stock = typeof product.stock === "number" ? product.stock : 20;
                const isLowStock = stock <= 5;
                const catLabel = normalizeCategory(product.category);
                const imgSrc = (product as Product & { image?: string }).image;
                const showImg = !!imgSrc && !brokenImages[product.id];

                return (
                  <article
                    key={product.id}
                    className="group flex flex-col justify-between rounded-3xl border border-[#321B12]/10 bg-white p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div>
                      <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#E9C6B4]/60 via-[#F7F0E7] to-[#D8B995]/65 flex items-center justify-center">
                        {showImg ? (
                          <img
                            src={imgSrc}
                            alt={product.name}
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                            }
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <Coffee className="h-10 w-10 text-[#321B12]/40" strokeWidth={1.5} />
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
                          {catLabel}
                        </span>
                        <Link href={`/produk/${product.id}`} className="block">
                          <h2 className="font-serif-display text-xl font-semibold text-[#321B12] hover:underline">
                            {product.name}
                          </h2>
                        </Link>
                        <p className="line-clamp-2 text-xs text-[#321B12]/65">
                          {product.description || "Menu spesial Kopi & Gaya."}
                        </p>
                        <div className="flex items-center justify-between pt-1 text-xs">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Star className="h-3.5 w-3.5 fill-[#D8B995] text-[#D8B995]" />
                            4.8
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
                            {isLowStock ? `Sisa ${stock}` : "Tersedia"}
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

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(loggedIn) => {
          setUser(loggedIn);
          showToast(`Selamat datang, ${loggedIn.name}!`);
          if (loggedIn.role === "admin") {
            router.push("/admin");
          }
        }}
      />

      <OrderTrackingModal
        open={trackingOpen}
        onClose={() => setTrackingOpen(false)}
        orders={orders}
        activeCustomerName={user?.name}
        isAdmin={user?.role === "admin"}
      />

      {cartOpen && (
        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onCheckout={(order) => {
            setCartItems([]);
            setOrders(loadStoredOrders());
            setTrackingOpen(true);
            showToast(`Pesanan #${order.id} masuk & stok bahan baku dikurangi`);
          }}
        />
      )}
    </div>
  );
}