"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Boxes,
  ChartNoAxesCombined,
  ClipboardList,
  Coffee,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  TrendingUp,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import AdminStockTable from "@/components/AdminStockTable";

type AdminTab =
  | "dashboard"
  | "produk"
  | "pesanan"
  | "stok"
  | "laporan"
  | "pelanggan"
  | "pengaturan";

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "produk", label: "Manajemen Produk", icon: Coffee },
  { id: "pesanan", label: "Manajemen Pesanan", icon: ClipboardList },
  { id: "stok", label: "Manajemen Stok", icon: Boxes },
  { id: "laporan", label: "Laporan Penjualan", icon: FileBarChart2 },
  { id: "pelanggan", label: "Data Pelanggan", icon: Users },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
];

const CHART_POINTS = [
  { day: "Sen", value: 6.8 },
  { day: "Sel", value: 8.2 },
  { day: "Rab", value: 11.4 },
  { day: "Kam", value: 11.6 },
  { day: "Jum", value: 10.9 },
  { day: "Sab", value: 11.5 },
  { day: "Min", value: 12.75 },
];

const RECENT_ORDERS = [
  { id: "#INV-2487", customer: "Andi Pratama", date: "28 Des 2026", total: "Rp 72.000", status: "Menunggu" },
  { id: "#INV-2486", customer: "Siti Aisyah", date: "27 Des 2026", total: "Rp 118.000", status: "Diproses" },
  { id: "#INV-2485", customer: "Budi Santoso", date: "27 Des 2026", total: "Rp 95.000", status: "Selesai" },
];

const TOP_PRODUCTS = [
  { name: "Caramel Oat Latte", sold: "1.2k terjual", img: "/images/caramel-oat-latte.jpg" },
  { name: "Butter Croissant Gold", sold: "980 terjual", img: "/images/croissant.jpg" },
  { name: "Strawberry Matcha Cream", sold: "764 terjual", img: "/images/strawberry-matcha.jpg" },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number>(6);
  const [search, setSearch] = useState("");

  const svgCoords = useMemo(() => {
    const width = 560;
    const height = 190;
    const padX = 36;
    const padY = 24;
    const maxVal = 15;
    return CHART_POINTS.map((pt, i) => {
      const x = padX + (i / (CHART_POINTS.length - 1)) * (width - padX * 2);
      const y = height - padY - (pt.value / maxVal) * (height - padY * 2);
      return { ...pt, x, y };
    });
  }, []);

  const linePath = svgCoords
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const statusBadge = (status: string) => {
    if (status === "Selesai") return "bg-[#89927A]/20 text-[#321B12]";
    if (status === "Diproses") return "bg-[#D8B995]/35 text-[#321B12]";
    return "bg-[#E9C6B4]/60 text-[#321B12]";
  };

  const activeLabel = SIDEBAR_ITEMS.find((s) => s.id === activeTab)?.label ?? "Dashboard";

  const SidebarContent = () => (
    <aside className="flex h-full w-64 flex-col justify-between bg-[#321B12] p-5 text-[#F7F0E7]">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F0E7] text-[#321B12]">
              <Coffee className="h-5 w-5" />
            </div>
            <div>
              <p className="font-serif-display text-lg font-semibold leading-none">Kopi &amp; Gaya</p>
              <p className="text-[11px] text-[#D8B995] mt-1">Admin Panel</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-[#F7F0E7]/80 hover:bg-white/10"
            aria-label="Tutup sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setDrawerOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#F7F0E7] text-[#321B12] shadow-sm"
                    : "text-[#F7F0E7]/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <Link
        href="/"
        className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#E9C6B4] transition hover:bg-white/10"
      >
        <LogOut className="h-4 w-4" />
        <span>Keluar</span>
      </Link>
    </aside>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F0E7] text-[#321B12]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <SidebarContent />
          <button
            type="button"
            className="flex-1 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-label="Backdrop"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-[#321B12]/10 bg-[#F7F0E7]/90 backdrop-blur-md px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden rounded-xl border border-[#321B12]/15 bg-white p-2"
              aria-label="Buka menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs text-[#321B12]/60">Dashboard &gt; {activeLabel}</p>
              <h1 className="font-serif-display text-2xl font-semibold">{activeLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#321B12]/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari laporan..."
                className="w-full rounded-full border border-[#321B12]/15 bg-white pl-9 pr-3 py-1.5 text-sm focus:border-[#321B12] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 rounded-full border border-[#321B12]/10 bg-white px-3 py-1.5 text-xs font-medium">
              <span className="h-2 w-2 rounded-full bg-[#89927A]" />
              7 Hari Terakhir
            </div>
          </div>
        </header>

        <main className="p-5 sm:p-6 space-y-6">
          {/* 4 KPI Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                label: "Total Pendapatan",
                value: "Rp 12.750.000",
                delta: "+12%",
                icon: ChartNoAxesCombined,
                tone: "text-[#89927A]",
              },
              {
                label: "Total Pesanan",
                value: "248",
                delta: "+8%",
                icon: ShoppingBag,
                tone: "text-[#89927A]",
              },
              {
                label: "Produk Aktif",
                value: "24",
                delta: "0%",
                icon: Package,
                tone: "text-[#321B12]/60",
              },
              {
                label: "Stok Menipis",
                value: "3",
                delta: "-1",
                icon: TriangleAlert,
                tone: "text-rose-700",
              },
            ].map(({ label, value, delta, icon: Icon, tone }) => (
              <div
                key={label}
                className="rounded-3xl border border-[#321B12]/10 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#321B12]/65">{label}</span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F7F0E7] text-[#321B12]">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
                <p className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${tone}`}>
                  <TrendingUp className="h-3.5 w-3.5" />
                  {delta} dari periode lalu
                </p>
              </div>
            ))}
          </section>

          {activeTab === "dashboard" && (
            <>
              {/* Chart + Recent Orders + Top Products */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Grafik Pendapatan */}
                <div className="xl:col-span-5 rounded-3xl border border-[#321B12]/10 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-base">Grafik Pendapatan</h2>
                    <span className="rounded-full bg-[#321B12] px-3 py-1 text-xs font-semibold text-[#F7F0E7]">
                      Rp {CHART_POINTS[hoveredIdx].value.toFixed(2)} jt
                    </span>
                  </div>
                  <svg viewBox="0 0 560 190" className="w-full h-48 overflow-visible">
                    {[0, 5, 10, 15].map((tick) => {
                      const y = 166 - (tick / 15) * 142;
                      return (
                        <g key={tick}>
                          <line
                            x1={36}
                            x2={524}
                            y1={y}
                            y2={y}
                            stroke="#321B12"
                            strokeOpacity={0.08}
                            strokeDasharray="4 4"
                          />
                          <text x={4} y={y + 4} fontSize={10} fill="#321B12" fillOpacity={0.55}>
                            {tick}jt
                          </text>
                        </g>
                      );
                    })}
                    <path d={linePath} fill="none" stroke="#321B12" strokeWidth={2.5} />
                    {svgCoords.map((pt, i) => (
                      <g
                        key={pt.day}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(i)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={hoveredIdx === i ? 6 : 4}
                          fill={hoveredIdx === i ? "#321B12" : "#D8B995"}
                          stroke="#F7F0E7"
                          strokeWidth={2}
                        />
                        <text
                          x={pt.x}
                          y={185}
                          textAnchor="middle"
                          fontSize={11}
                          fill="#321B12"
                          fillOpacity={hoveredIdx === i ? 1 : 0.65}
                        >
                          {pt.day}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Pesanan Terbaru */}
                <div className="xl:col-span-4 rounded-3xl border border-[#321B12]/10 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-base">Pesanan Terbaru</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("pesanan")}
                      className="text-xs font-medium text-[#321B12]/70 hover:underline"
                    >
                      Lihat Semua &rarr;
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#321B12]/10 text-[#321B12]/60">
                          <th className="py-2">ID</th>
                          <th className="py-2">Pelanggan</th>
                          <th className="py-2">Total</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {RECENT_ORDERS.map((order) => (
                          <tr key={order.id} className="border-b border-[#321B12]/5 last:border-0">
                            <td className="py-2.5 font-semibold">{order.id}</td>
                            <td className="py-2.5">{order.customer}</td>
                            <td className="py-2.5 font-medium">{order.total}</td>
                            <td className="py-2.5">
                              <span className={`rounded-full px-2 py-0.5 font-semibold ${statusBadge(order.status)}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Produk Terlaris */}
                <div className="xl:col-span-3 rounded-3xl border border-[#321B12]/10 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-base">Produk Terlaris</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("produk")}
                      className="text-xs font-medium text-[#321B12]/70 hover:underline"
                    >
                      Lihat Semua &rarr;
                    </button>
                  </div>
                  <div className="space-y-3">
                    {TOP_PRODUCTS.map((item) => (
                      <div key={item.name} className="flex items-center gap-3">
                        <img
                          src={item.img}
                          alt={item.name}
                          className="h-11 w-11 rounded-xl object-cover bg-[#F7F0E7]"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{item.name}</p>
                          <p className="text-xs text-[#321B12]/60">{item.sold}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Ringkasan Bahan Baku langsung di Dashboard */}
              <AdminStockTable />
            </>
          )}

          {(activeTab === "stok" || activeTab === "laporan") && <AdminStockTable />}

          {activeTab === "pesanan" && (
            <div className="rounded-3xl border border-[#321B12]/10 bg-white p-5 sm:p-6 shadow-sm">
              <h2 className="font-semibold text-base mb-4">Daftar Pesanan</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#321B12]/10 text-xs text-[#321B12]/60">
                      <th className="py-2.5 pr-4">ID Pesanan</th>
                      <th className="py-2.5 pr-4">Pelanggan</th>
                      <th className="py-2.5 pr-4">Tanggal</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RECENT_ORDERS.map((order) => (
                      <tr key={order.id} className="border-b border-[#321B12]/5 last:border-0">
                        <td className="py-3 pr-4 font-semibold">{order.id}</td>
                        <td className="py-3 pr-4">{order.customer}</td>
                        <td className="py-3 pr-4 text-[#321B12]/70">{order.date}</td>
                        <td className="py-3 pr-4 font-medium">{order.total}</td>
                        <td className="py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge(order.status)}`}>
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "produk" && (
            <div className="rounded-3xl border border-[#321B12]/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="font-semibold text-base">Produk Terlaris &amp; Katalog Aktif</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TOP_PRODUCTS.map((item) => (
                  <div key={item.name} className="flex items-center gap-3 rounded-2xl border border-[#321B12]/10 p-3">
                    <img src={item.img} alt={item.name} className="h-14 w-14 rounded-xl object-cover bg-[#F7F0E7]" />
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-[#321B12]/65">{item.sold}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeTab === "pelanggan" || activeTab === "pengaturan") && (
            <div className="rounded-3xl border border-[#321B12]/10 bg-white p-6 shadow-sm">
              <h2 className="font-semibold text-base">{activeLabel}</h2>
              <p className="mt-1 text-sm text-[#321B12]/70">
                Modul {activeLabel.toLowerCase()} siap dihubungkan dengan data dari `src/lib/store.ts`.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}