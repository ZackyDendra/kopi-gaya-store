"use client";

import { useEffect, useState } from "react";
import { Package, ShoppingCart, DollarSign, Trash2, Plus, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  Product,
  Order,
  loadProducts,
  saveProducts,
  loadOrders,
  saveOrders,
  formatRupiah,
} from "@/lib/store";

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<"orders" | "products" | "tutorial">("orders");

  // Form tambah produk
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Product["category"]>("Coffee");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    setProducts(loadProducts());
    setOrders(loadOrders());
  }, []);

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  const handleStatusChange = (id: string, status: Order["status"]) => {
    const updated = orders.map((o) => (o.id === id ? { ...o, status } : o));
    setOrders(updated);
    saveOrders(updated);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price || !stock) return;
    const newProduct: Product = {
      id: `p-${Date.now()}`,
      name: name.trim(),
      category,
      price: Number(price),
      stock: Number(stock),
      badge: "New",
      description: description.trim() || "Produk pilihan Kopi & Gaya.",
      image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
    };
    const updated = [newProduct, ...products];
    setProducts(updated);
    saveProducts(updated);
    setName("");
    setPrice("");
    setStock("");
    setDescription("");
  };

  const handleDeleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    saveProducts(updated);
  };

  return (
    <div className="min-h-screen pb-16">
      <Navbar mode="admin" />

      <main className="mx-auto max-w-6xl px-4 pt-8">
        <h1 className="font-serif text-3xl font-bold text-espresso sm:text-4xl">
          Dashboard Admin
        </h1>
        <p className="mt-1 text-sm text-espresso/70">
          Kelola pesanan masuk, katalog produk, dan panduan penggunaan aplikasi.
        </p>

        {/* Stat Cards */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="luxury-shadow rounded-3xl border border-gold/20 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-blush p-3 text-espresso">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-espresso/60">Total Pendapatan</p>
                <p className="font-serif text-2xl font-bold">{formatRupiah(totalRevenue)}</p>
              </div>
            </div>
          </div>

          <div className="luxury-shadow rounded-3xl border border-gold/20 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-sage p-3 text-espresso">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-espresso/60">Total Pesanan</p>
                <p className="font-serif text-2xl font-bold">{orders.length}</p>
              </div>
            </div>
          </div>

          <div className="luxury-shadow rounded-3xl border border-gold/20 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-ivory p-3 text-espresso">
                <Package className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs text-espresso/60">Total Produk</p>
                <p className="font-serif text-2xl font-bold">{products.length}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={() => setTab("orders")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === "orders"
                ? "bg-espresso text-ivory"
                : "border border-gold/30 bg-white text-espresso/80"
            }`}
          >
            Pesanan Masuk ({orders.length})
          </button>
          <button
            onClick={() => setTab("products")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === "products"
                ? "bg-espresso text-ivory"
                : "border border-gold/30 bg-white text-espresso/80"
            }`}
          >
            Kelola Produk ({products.length})
          </button>
          <button
            onClick={() => setTab("tutorial")}
            className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition ${
              tab === "tutorial"
                ? "bg-espresso text-ivory"
                : "border border-gold/30 bg-white text-espresso/80"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" /> Tutorial &amp; Deploy
          </button>
        </div>

        {/* Orders Tab */}
        {tab === "orders" && (
          <section className="luxury-shadow mt-6 overflow-x-auto rounded-3xl border border-gold/20 bg-white p-5">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-gold/20 text-xs uppercase tracking-wider text-espresso/60">
                  <th className="pb-3">ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Item</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 font-mono text-xs font-bold">{order.id}</td>
                    <td className="py-3">
                      <p className="font-semibold">{order.customerName}</p>
                      <p className="text-xs text-espresso/60">{order.address}</p>
                    </td>
                    <td className="py-3 text-xs">
                      {order.items.map((i, idx) => (
                        <div key={idx}>
                          {i.qty}x {i.name}
                        </div>
                      ))}
                    </td>
                    <td className="py-3 font-semibold">{formatRupiah(order.total)}</td>
                    <td className="py-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as Order["status"])
                        }
                        className="rounded-full border border-gold/30 bg-ivory px-3 py-1 text-xs font-semibold outline-none"
                      >
                        <option value="Menunggu">Menunggu</option>
                        <option value="Diproses">Diproses</option>
                        <option value="Selesai">Selesai</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Products Tab */}
        {tab === "products" && (
          <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleAddProduct}
              className="luxury-shadow h-fit rounded-3xl border border-gold/20 bg-white p-5"
            >
              <h2 className="font-serif text-xl font-bold">Tambah Produk Baru</h2>
              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Nama Produk"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-sm outline-none"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Product["category"])}
                  className="w-full rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-sm outline-none"
                >
                  <option value="Coffee">Coffee</option>
                  <option value="Non-Coffee">Non-Coffee</option>
                  <option value="Pastry">Pastry</option>
                  <option value="Merch">Merch</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    placeholder="Harga (Rp)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-sm outline-none"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Stok"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-sm outline-none"
                  />
                </div>
                <textarea
                  placeholder="Deskripsi singkat..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-gold/30 bg-ivory px-3 py-2 text-sm outline-none"
                  rows={2}
                />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-espresso py-2.5 text-xs font-semibold text-ivory hover:opacity-90"
                >
                  <Plus className="h-4 w-4" /> Simpan Produk
                </button>
              </div>
            </form>

            <div className="space-y-3 lg:col-span-2">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="luxury-shadow flex items-center gap-4 rounded-3xl border border-gold/20 bg-white p-4"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-[11px] font-semibold uppercase text-gold">{p.category}</p>
                    <h3 className="font-serif text-lg font-bold">{p.name}</h3>
                    <p className="text-xs text-espresso/70">
                      {formatRupiah(p.price)} • Stok: {p.stock}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteProduct(p.id)}
                    className="rounded-full p-2 text-espresso/40 hover:bg-blush hover:text-red-600"
                    title="Hapus produk"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tutorial Tab */}
        {tab === "tutorial" && (
          <section className="luxury-shadow mt-6 space-y-4 rounded-3xl border border-gold/20 bg-white p-6 text-sm leading-relaxed text-espresso/85">
            <h2 className="font-serif text-2xl font-bold text-espresso">
              Tutorial Penggunaan &amp; Deploy ke Vercel
            </h2>
            <div>
              <h3 className="font-bold text-espresso">1. Sisi Customer (Halaman `/`)</h3>
              <p>
                Filter menu berdasarkan kategori, cari produk, klik <b>Tambah</b> untuk memasukkan ke
                keranjang, lalu isi form checkout. Stok produk akan otomatis berkurang dan pesanan
                masuk ke Admin Panel.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-espresso">2. Sisi Admin (Halaman `/admin`)</h3>
              <p>
                Pantau total pendapatan dan pesanan masuk, ubah status pesanan (Menunggu / Diproses
                / Selesai), serta tambah atau hapus produk di tab <b>Kelola Produk</b>.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-espresso">3. Cara Deploy ke Vercel</h3>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Ekstrak file ZIP ini, lalu buka folder di VS Code.</li>
                <li>Jalankan <code>npm install</code> dan <code>npm run dev</code> untuk tes lokal.</li>
                <li>Push folder ke repository GitHub baru.</li>
                <li>Buka <b>vercel.com</b> → <b>Add New Project</b> → pilih repo GitHub → klik <b>Deploy</b>.</li>
              </ol>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
