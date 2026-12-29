"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Coffee,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  PackagePlus,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import {
  formatRupiah,
  INITIAL_PRODUCTS,
  loadProducts,
  saveProducts,
  type Product,
} from "@/lib/store";
import { getSessionUser, logoutUser, type AuthUser } from "@/lib/auth";
import {
  INITIAL_MATERIALS,
  loadMaterials,
  loadStoredOrders,
  saveMaterials,
  updateOrderStatus,
  type CafeOrderStatus,
  type RawMaterial,
  type StoredOrder,
} from "@/lib/inventory";

type AdminTab =
  | "dashboard"
  | "products"
  | "orders"
  | "stock"
  | "reports"
  | "customers"
  | "settings";

interface RegisteredCustomer {
  name: string;
  email: string;
  role: "customer" | "admin";
}

const CAFE_SETTINGS_KEY = "kopi_gaya_cafe_settings_v1";
const STATUS_OPTIONS: CafeOrderStatus[] = [
  "Menunggu",
  "Diproses",
  "Siap Diambil",
  "Selesai",
];

const NAV_ITEMS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Manajemen Produk", icon: Coffee },
  { id: "orders", label: "Manajemen Pesanan", icon: ClipboardList },
  { id: "stock", label: "Manajemen Stok", icon: Boxes },
  { id: "reports", label: "Laporan Penjualan", icon: BarChart3 },
  { id: "customers", label: "Data Pelanggan", icon: Users },
  { id: "settings", label: "Pengaturan", icon: Settings },
];

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<RegisteredCustomer[]>([]);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Form tambah produk
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Coffee");
  const [newProdPrice, setNewProdPrice] = useState("35000");
  const [newProdStock, setNewProdStock] = useState("20");
  const [newProdDesc, setNewProdDesc] = useState("");

  // Form tambah bahan baku
  const [newMatName, setNewMatName] = useState("");
  const [newMatUnit, setNewMatUnit] = useState<"ml" | "gr" | "pcs">("ml");
  const [newMatStock, setNewMatStock] = useState("2000");
  const [newMatThreshold, setNewMatThreshold] = useState("400");

  // Pengaturan kafe
  const [cafeName, setCafeName] = useState("Kopi & Gaya");
  const [serviceNote, setServiceNote] = useState("Dine-in & Pickup Aktif");
  const [taxPercent, setTaxPercent] = useState("10");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2500);
  };

  const refreshAll = () => {
    const loadedOrders = loadStoredOrders();
    const loadedMaterials = loadMaterials();
    const loadedProducts = loadProducts();
    setOrders(loadedOrders);
    setMaterials(loadedMaterials);
    setProducts(
      Array.isArray(loadedProducts) && loadedProducts.length > 0
        ? loadedProducts
        : INITIAL_PRODUCTS
    );

    try {
      const rawUsers = window.localStorage.getItem("kopi_gaya_users_v1");
      const parsedUsers = rawUsers ? (JSON.parse(rawUsers) as RegisteredCustomer[]) : [];
      const derivedFromOrders: RegisteredCustomer[] = loadedOrders.map((o) => ({
        name: o.customerName || o.customer || "Pelanggan",
        email: "-",
        role: "customer",
      }));
      const merged = [...parsedUsers, ...derivedFromOrders];
      const uniqueMap = new Map<string, RegisteredCustomer>();
      for (const item of merged) {
        const key = `${item.name.toLowerCase()}|${item.email.toLowerCase()}`;
        if (!uniqueMap.has(key)) uniqueMap.set(key, item);
      }
      setCustomers(Array.from(uniqueMap.values()));
    } catch {
      setCustomers([]);
    }
  };

  useEffect(() => {
    setUser(getSessionUser());
    refreshAll();
    try {
      const rawSettings = window.localStorage.getItem(CAFE_SETTINGS_KEY);
      if (rawSettings) {
        const s = JSON.parse(rawSettings) as {
          cafeName?: string;
          serviceNote?: string;
          taxPercent?: string;
        };
        if (s.cafeName) setCafeName(s.cafeName);
        if (s.serviceNote) setServiceNote(s.serviceNote);
        if (s.taxPercent) setTaxPercent(s.taxPercent);
      }
    } catch {
      // ignore
    }
  }, []);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total || 0), 0),
    [orders]
  );

  const lowStockMaterials = useMemo(
    () =>
      materials.filter(
        (m) => Number(m.initialStock) - Number(m.used) <= Number(m.minThreshold)
      ),
    [materials]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        (o.customerName || o.customer || "").toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const handleStatusChange = (orderId: string, nextStatus: CafeOrderStatus) => {
    const updated = updateOrderStatus(orderId, nextStatus);
    setOrders(updated);
    notify(`Status #${orderId} diubah menjadi "${nextStatus}"`);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const price = Math.max(1000, Number(newProdPrice) || 0);
    const stock = Math.max(0, Number(newProdStock) || 0);
    const item: Product = {
      id: `${newProdName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: newProdName.trim(),
      category: newProdCategory,
      price,
      stock,
      description: newProdDesc.trim() || "Menu spesial Kopi & Gaya.",
    } as Product;
    const next = [item, ...products];
    setProducts(next);
    saveProducts(next);
    setNewProdName("");
    setNewProdDesc("");
    notify(`Produk "${item.name}" ditambahkan`);
  };

  const handleUpdateProduct = (id: string, patch: Partial<Product>) => {
    const next = products.map((p) => (p.id === id ? { ...p, ...patch } : p));
    setProducts(next);
    saveProducts(next);
    notify("Perubahan produk disimpan");
  };

  const handleDeleteProduct = (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    saveProducts(next);
    notify("Produk dihapus");
  };

  const handleRestockMaterial = (id: string, addAmount: number) => {
    const next = materials.map((m) =>
      m.id === id
        ? { ...m, initialStock: Number(m.initialStock) + addAmount }
        : m
    );
    setMaterials(next);
    saveMaterials(next);
    notify(`Stok ditambah +${addAmount}`);
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName.trim()) return;
    const item: RawMaterial = {
      id: `mat-${Date.now()}`,
      name: newMatName.trim(),
      unit: newMatUnit,
      initialStock: Math.max(1, Number(newMatStock) || 1000),
      used: 0,
      minThreshold: Math.max(1, Number(newMatThreshold) || 200),
    };
    const next = [...materials, item];
    setMaterials(next);
    saveMaterials(next);
    setNewMatName("");
    notify(`Bahan baku "${item.name}" ditambahkan`);
  };

  const handleResetMaterials = () => {
    setMaterials(INITIAL_MATERIALS);
    saveMaterials(INITIAL_MATERIALS);
    notify("Bahan baku direset ke data awal");
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    window.localStorage.setItem(
      CAFE_SETTINGS_KEY,
      JSON.stringify({ cafeName, serviceNote, taxPercent })
    );
    notify("Pengaturan kafe tersimpan");
  };

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === tab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-[#321B12] text-[#F7F0E7] flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F0E7] text-[#321B12]">
              <Coffee className="h-4 w-4" />
            </div>
            <div>
              <p className="font-serif-display text-base font-semibold leading-tight">
                {cafeName}
              </p>
              <p className="text-[11px] text-[#F7F0E7]/70">Admin Panel</p>
            </div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    refreshAll();
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#F7F0E7] text-[#321B12]"
                      : "text-[#F7F0E7]/80 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-3 text-xs">
          <Link
            href="/"
            className="block rounded-xl px-3 py-2 text-[#F7F0E7]/85 hover:bg-white/10"
          >
            ← Kembali ke Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-rose-200 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-7 space-y-6 overflow-x-auto">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#321B12]/60">
              Dashboard &gt; {currentNav.label}
              {user ? ` • ${user.name}` : ""}
            </p>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold">
              {currentNav.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari invoice / pelanggan..."
              className="rounded-full border border-[#321B12]/15 bg-white px-4 py-2 text-xs focus:border-[#321B12] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                refreshAll();
                notify("Data disinkronkan dari localStorage");
              }}
              className="rounded-full bg-[#321B12] px-4 py-2 text-xs font-medium text-[#F7F0E7]"
            >
              Refresh Data
            </button>
          </div>
        </header>

        {toast && (
          <div className="rounded-2xl bg-[#321B12] px-4 py-2.5 text-xs font-medium text-[#F7F0E7]">
            {toast}
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#321B12]/10 bg-white p-4">
            <p className="text-xs text-[#321B12]/60">Total Pendapatan</p>
            <p className="mt-1 text-xl font-bold">{formatRupiah(totalRevenue)}</p>
          </div>
          <div className="rounded-2xl border border-[#321B12]/10 bg-white p-4">
            <p className="text-xs text-[#321B12]/60">Total Pesanan</p>
            <p className="mt-1 text-xl font-bold">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-[#321B12]/10 bg-white p-4">
            <p className="text-xs text-[#321B12]/60">Produk Aktif</p>
            <p className="mt-1 text-xl font-bold">{products.length}</p>
          </div>
          <div className="rounded-2xl border border-[#321B12]/10 bg-white p-4">
            <p className="text-xs text-[#321B12]/60">Bahan Baku Menipis</p>
            <p className="mt-1 text-xl font-bold text-amber-700">
              {lowStockMaterials.length}
            </p>
          </div>
        </section>

        {/* TAB: DASHBOARD */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-xl font-semibold">Pesanan Terbaru</h2>
                <button
                  type="button"
                  onClick={() => setTab("orders")}
                  className="text-xs font-semibold underline"
                >
                  Kelola Semua →
                </button>
              </div>
              <OrdersTable orders={filteredOrders.slice(0, 6)} onStatusChange={handleStatusChange} />
            </section>

            <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-3">
              <h2 className="font-serif-display text-xl font-semibold">
                Pemakaian &amp; Sisa Bahan Baku (ml / gr / pcs)
              </h2>
              <MaterialsTable materials={materials} onRestock={handleRestockMaterial} />
            </section>
          </div>
        )}

        {/* TAB: MANAJEMEN PRODUK */}
        {tab === "products" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddProduct}
              className="rounded-3xl border border-[#321B12]/10 bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
            >
              <input
                required
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                placeholder="Nama menu baru"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <select
                value={newProdCategory}
                onChange={(e) => setNewProdCategory(e.target.value)}
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              >
                <option value="Coffee">Coffee</option>
                <option value="Non-Coffee">Non-Coffee</option>
                <option value="Pastry">Pastry</option>
                <option value="Merch">Merch</option>
              </select>
              <input
                type="number"
                required
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
                placeholder="Harga"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                value={newProdStock}
                onChange={(e) => setNewProdStock(e.target.value)}
                placeholder="Stok"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#321B12] px-4 py-2 text-xs font-medium text-[#F7F0E7]"
              >
                <Plus className="h-4 w-4" />
                Tambah Menu
              </button>
              <input
                value={newProdDesc}
                onChange={(e) => setNewProdDesc(e.target.value)}
                placeholder="Deskripsi singkat menu (opsional)"
                className="sm:col-span-5 rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
            </form>

            <div className="rounded-3xl border border-[#321B12]/10 bg-white p-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#321B12]/10 text-[#321B12]/65">
                    <th className="py-2.5 pr-3">Nama Menu</th>
                    <th className="py-2.5 pr-3">Kategori</th>
                    <th className="py-2.5 pr-3">Harga (Rp)</th>
                    <th className="py-2.5 pr-3">Stok</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-[#321B12]/5">
                      <td className="py-2.5 pr-3 font-medium">{p.name}</td>
                      <td className="py-2.5 pr-3">{p.category}</td>
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          value={p.price}
                          onChange={(e) =>
                            handleUpdateProduct(p.id, {
                              price: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-28 rounded-lg border border-[#321B12]/15 px-2 py-1"
                        />
                      </td>
                      <td className="py-2.5 pr-3">
                        <input
                          type="number"
                          value={p.stock ?? 20}
                          onChange={(e) =>
                            handleUpdateProduct(p.id, {
                              stock: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-20 rounded-lg border border-[#321B12]/15 px-2 py-1"
                        />
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="rounded-lg p-1.5 text-rose-700 hover:bg-rose-50"
                          aria-label="Hapus produk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: MANAJEMEN PESANAN */}
        {tab === "orders" && (
          <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-3">
            <h2 className="font-serif-display text-xl font-semibold">
              Daftar Pesanan &amp; Kontrol Status
            </h2>
            <OrdersTable orders={filteredOrders} onStatusChange={handleStatusChange} />
          </section>
        )}

        {/* TAB: MANAJEMEN STOK */}
        {tab === "stock" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddMaterial}
              className="rounded-3xl border border-[#321B12]/10 bg-white p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
            >
              <input
                required
                value={newMatName}
                onChange={(e) => setNewMatName(e.target.value)}
                placeholder="Nama bahan baku baru"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <select
                value={newMatUnit}
                onChange={(e) => setNewMatUnit(e.target.value as "ml" | "gr" | "pcs")}
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              >
                <option value="ml">ml</option>
                <option value="gr">gr</option>
                <option value="pcs">pcs</option>
              </select>
              <input
                type="number"
                required
                value={newMatStock}
                onChange={(e) => setNewMatStock(e.target.value)}
                placeholder="Stok awal"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                value={newMatThreshold}
                onChange={(e) => setNewMatThreshold(e.target.value)}
                placeholder="Batas restock"
                className="rounded-xl border border-[#321B12]/15 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#321B12] px-4 py-2 text-xs font-medium text-[#F7F0E7]"
              >
                <PackagePlus className="h-4 w-4" />
                Tambah Bahan
              </button>
            </form>

            <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-xl font-semibold">
                  Stok Bahan Baku &amp; Restock
                </h2>
                <button
                  type="button"
                  onClick={handleResetMaterials}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#321B12]/20 px-3 py-1.5 text-xs font-medium"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Awal
                </button>
              </div>
              <MaterialsTable materials={materials} onRestock={handleRestockMaterial} />
            </section>
          </div>
        )}

        {/* TAB: LAPORAN PENJUALAN */}
        {tab === "reports" && (
          <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-4">
            <h2 className="font-serif-display text-xl font-semibold">
              Laporan Penjualan &amp; Rekap Transaksi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="rounded-2xl bg-[#F7F0E7] p-4">
                <p className="text-[#321B12]/65">Dine-in</p>
                <p className="text-lg font-bold mt-1">
                  {orders.filter((o) => o.orderType === "Dine-in").length} transaksi
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7F0E7] p-4">
                <p className="text-[#321B12]/65">Pickup</p>
                <p className="text-lg font-bold mt-1">
                  {orders.filter((o) => o.orderType === "Pickup").length} transaksi
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7F0E7] p-4">
                <p className="text-[#321B12]/65">Pesanan Selesai</p>
                <p className="text-lg font-bold mt-1">
                  {orders.filter((o) => o.status === "Selesai").length} transaksi
                </p>
              </div>
            </div>
            <OrdersTable orders={filteredOrders} onStatusChange={handleStatusChange} />
          </section>
        )}

        {/* TAB: DATA PELANGGAN */}
        {tab === "customers" && (
          <section className="rounded-3xl border border-[#321B12]/10 bg-white p-5 space-y-3 overflow-x-auto">
            <h2 className="font-serif-display text-xl font-semibold">Data Pelanggan</h2>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#321B12]/10 text-[#321B12]/65">
                  <th className="py-2.5 pr-3">Nama</th>
                  <th className="py-2.5 pr-3">Email</th>
                  <th className="py-2.5">Role</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c, idx) => (
                  <tr key={`${c.name}-${idx}`} className="border-b border-[#321B12]/5">
                    <td className="py-2.5 pr-3 font-medium">{c.name}</td>
                    <td className="py-2.5 pr-3">{c.email}</td>
                    <td className="py-2.5 capitalize">{c.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* TAB: PENGATURAN */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-lg rounded-3xl border border-[#321B12]/10 bg-white p-6 space-y-4"
          >
            <h2 className="font-serif-display text-xl font-semibold">Pengaturan Kedai</h2>
            <div>
              <label className="block text-xs font-medium mb-1">Nama Kedai</label>
              <input
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                className="w-full rounded-xl border border-[#321B12]/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Catatan Layanan</label>
              <input
                value={serviceNote}
                onChange={(e) => setServiceNote(e.target.value)}
                className="w-full rounded-xl border border-[#321B12]/15 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Pajak / Layanan (%)</label>
              <input
                type="number"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full rounded-xl border border-[#321B12]/15 px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#321B12] px-6 py-2.5 text-sm font-medium text-[#F7F0E7]"
            >
              Simpan Pengaturan
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

function OrdersTable({
  orders,
  onStatusChange,
}: {
  orders: StoredOrder[];
  onStatusChange: (id: string, status: CafeOrderStatus) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#321B12]/10 text-[#321B12]/65">
            <th className="py-2.5 pr-3">ID</th>
            <th className="py-2.5 pr-3">Pelanggan</th>
            <th className="py-2.5 pr-3">Layanan &amp; Meja</th>
            <th className="py-2.5 pr-3">Item</th>
            <th className="py-2.5 pr-3">Total</th>
            <th className="py-2.5">Status (Edit)</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-[#321B12]/5">
              <td className="py-2.5 pr-3 font-semibold">#{o.id}</td>
              <td className="py-2.5 pr-3">{o.customerName || o.customer}</td>
              <td className="py-2.5 pr-3">
                {o.orderType || "Dine-in"} • {o.tableOrNote || "Meja 01"}
              </td>
              <td className="py-2.5 pr-3 max-w-[220px] truncate">
                {o.itemsSummary || `${o.itemsCount ?? 1} item`}
              </td>
              <td className="py-2.5 pr-3 font-semibold">{formatRupiah(o.total)}</td>
              <td className="py-2.5">
                <select
                  value={o.status}
                  onChange={(e) =>
                    onStatusChange(o.id, e.target.value as CafeOrderStatus)
                  }
                  className="rounded-lg border border-[#321B12]/20 bg-[#F7F0E7] px-2.5 py-1 font-medium"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MaterialsTable({
  materials,
  onRestock,
}: {
  materials: RawMaterial[];
  onRestock: (id: string, amount: number) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#321B12]/10 text-[#321B12]/65">
            <th className="py-2.5 pr-3">Bahan Baku</th>
            <th className="py-2.5 pr-3">Stok Awal</th>
            <th className="py-2.5 pr-3">Terpakai</th>
            <th className="py-2.5 pr-3">Sisa Akhir</th>
            <th className="py-2.5 pr-3">Status</th>
            <th className="py-2.5 text-right">Restock</th>
          </tr>
        </thead>
        <tbody>
          {materials.map((m) => {
            const remaining = Math.max(0, Number(m.initialStock) - Number(m.used));
            const low = remaining <= Number(m.minThreshold);
            return (
              <tr key={m.id} className="border-b border-[#321B12]/5">
                <td className="py-2.5 pr-3 font-medium">{m.name}</td>
                <td className="py-2.5 pr-3">
                  {m.initialStock.toLocaleString("id-ID")} {m.unit}
                </td>
                <td className="py-2.5 pr-3">
                  {m.used.toLocaleString("id-ID")} {m.unit}
                </td>
                <td className="py-2.5 pr-3 font-semibold">
                  {remaining.toLocaleString("id-ID")} {m.unit}
                </td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      low
                        ? "bg-rose-100 text-rose-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {low ? "Perlu Restock" : "Aman"}
                  </span>
                </td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onRestock(m.id, m.unit === "pcs" ? 50 : 500)}
                    className="rounded-lg bg-[#321B12] px-2.5 py-1 text-[11px] font-medium text-[#F7F0E7]"
                  >
                    +{m.unit === "pcs" ? "50 pcs" : `500 ${m.unit}`}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}