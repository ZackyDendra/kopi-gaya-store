"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import {
  Product,
  CartItem,
  Order,
  loadProducts,
  saveProducts,
  loadOrders,
  saveOrders,
  formatRupiah,
} from "@/lib/store";

const CATEGORIES = ["Semua", "Coffee", "Non-Coffee", "Pastry", "Merch"];

export default function CustomerPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    setProducts(loadProducts());
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2000);
  };

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`${product.name} ditambahkan ke keranjang`);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.qty + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.stock) return item;
          return { ...item, qty: nextQty };
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = (customerName: string, address: string, paymentMethod: string) => {
    const updatedProducts = products.map((p) => {
      const inCart = cart.find((c) => c.id === p.id);
      if (!inCart) return p;
      return { ...p, stock: Math.max(0, p.stock - inCart.qty) };
    });
    setProducts(updatedProducts);
    saveProducts(updatedProducts);

    const existingOrders = loadOrders();
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName,
      address,
      paymentMethod,
      items: cart.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      total: cart.reduce((s, i) => s + i.price * i.qty, 0),
      status: "Menunggu",
      createdAt: new Date().toLocaleString("id-ID"),
    };
    saveOrders([newOrder, ...existingOrders]);
    setCart([]);
  };

  const filtered = products.filter((p) => {
    const matchCat = category === "Semua" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="min-h-screen pb-16">
      <Navbar mode="customer" cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="mx-auto max-w-6xl px-4 pt-8">
        {/* Hero */}
        <section className="luxury-shadow relative overflow-hidden rounded-[2rem] border border-gold/25 bg-gradient-to-br from-blush/70 via-white to-sage/40 p-8 sm:p-12">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-espresso shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold" /> Koleksi Mewah &amp; Menggemaskan
            </span>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-espresso sm:text-5xl">
              Manjakan Hari dengan Kopi &amp; Estetika Pilihan
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-espresso/75 sm:text-base">
              Pesan minuman signature, pastry hangat, hingga tumbler keramik pastel. Semua
              tersinkronisasi real-time dengan Dashboard Admin.
            </p>
          </div>
        </section>

        {/* Search & Filter */}
        <section className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === cat
                    ? "bg-espresso text-ivory shadow-sm"
                    : "border border-gold/30 bg-white text-espresso/80 hover:bg-blush/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso/40" />
            <input
              type="text"
              placeholder="Cari menu favorit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-gold/30 bg-white py-2 pl-10 pr-4 text-xs outline-none focus:border-espresso"
            />
          </div>
        </section>

        {/* Products Grid */}
        <section className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="luxury-shadow group flex flex-col overflow-hidden rounded-3xl border border-gold/20 bg-white transition hover:-translate-y-1"
            >
              <div className="relative h-52 overflow-hidden bg-ivory">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {product.badge && (
                  <span className="absolute left-3 top-3 rounded-full bg-blush px-3 py-1 text-[11px] font-bold text-espresso shadow-sm">
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-gold">
                      {product.category}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-espresso">{product.name}</h3>
                  </div>
                  <span className="rounded-full bg-sage/70 px-2.5 py-0.5 text-[11px] font-semibold text-espresso">
                    Stok {product.stock}
                  </span>
                </div>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-espresso/70">
                  {product.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-gold/15 pt-4">
                  <span className="font-serif text-xl font-bold text-espresso">
                    {formatRupiah(product.price)}
                  </span>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.stock <= 0}
                    className="flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-ivory transition hover:opacity-90 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-espresso px-5 py-2.5 text-xs font-semibold text-ivory shadow-lg">
          {toast}
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />
    </div>
  );
}
