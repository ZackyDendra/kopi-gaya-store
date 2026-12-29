"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Coffee, Store, Utensils } from "lucide-react";
import { formatRupiah, type CartItem } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import {
  submitCafeOrder,
  type CafeOrderType,
  type CafePaymentMethod,
} from "@/lib/inventory";

const CART_STORAGE_KEY = "kopi_gaya_cart_v1";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<CafeOrderType>("Dine-in");
  const [tableOrNote, setTableOrNote] = useState("Meja 04");
  const [paymentMethod, setPaymentMethod] = useState<CafePaymentMethod>("QRIS");
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    const session = getSessionUser();
    if (session?.name) {
      setCustomerName(session.name);
    }
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const total = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0
  );

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const cartToProcess: CartItem[] =
      items.length > 0
        ? items
        : [
            {
              id: "caramel-oat-latte",
              name: "Caramel Oat Latte",
              category: "Coffee",
              price: 35000,
              qty: 1,
            } as CartItem,
          ];

    const { order } = submitCafeOrder({
      items: cartToProcess,
      customerName,
      orderType,
      tableOrNote,
      paymentMethod,
    });

    if (typeof window !== "undefined") {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
    setItems([]);
    setSubmittedName(order.customerName || customerName || "Pelanggan");
    setSubmittedId(order.id);
  };

  if (submittedId) {
    return (
      <div className="min-h-screen bg-[#F7F0E7] flex items-center justify-center p-4 text-[#321B12]">
        <div className="w-full max-w-md rounded-3xl border border-[#321B12]/10 bg-white p-8 text-center shadow-sm space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#89927A]" />
          <h1 className="font-serif-display text-3xl font-semibold">Pesanan Diterima</h1>
          <p className="text-sm text-[#321B12]/75">
            Terima kasih, <strong>{submittedName}</strong> ({submittedId}). Mode{" "}
            <strong>{orderType}</strong> — {tableOrNote}. Stok bahan baku (ml/gr/pcs) sudah
            otomatis dikurangi pada laporan admin.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-full border border-[#321B12]/20 px-5 py-2.5 text-sm font-medium hover:bg-[#F7F0E7]"
            >
              Kembali ke Menu
            </Link>
            <Link
              href="/admin"
              className="rounded-full bg-[#321B12] px-5 py-2.5 text-sm font-medium text-[#F7F0E7]"
            >
              Lihat Laporan Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] py-8 px-4">
      <div className="mx-auto max-w-3xl grid grid-cols-1 md:grid-cols-5 gap-6">
        <form
          onSubmit={handleCheckout}
          className="md:col-span-3 rounded-3xl border border-[#321B12]/10 bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-[#321B12]" />
            <h1 className="font-serif-display text-2xl font-semibold">Checkout Kafe</h1>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Nama Pemesan</label>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Masukkan nama pemesan"
              className="w-full rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/40 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Tipe Layanan Kafe</label>
            <div className="grid grid-cols-2 gap-2">
              {(["Dine-in", "Pickup"] as CafeOrderType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setOrderType(type);
                    setTableOrNote(type === "Dine-in" ? "Meja 04" : "Ambil di Bar");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                    orderType === type
                      ? "bg-[#321B12] text-[#F7F0E7] border-[#321B12]"
                      : "bg-white text-[#321B12] border-[#321B12]/15"
                  }`}
                >
                  {type === "Dine-in" ? <Utensils className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              {orderType === "Dine-in" ? "Nomor Meja / Catatan Barista" : "Catatan Pengambilan"}
            </label>
            <input
              value={tableOrNote}
              onChange={(e) => setTableOrNote(e.target.value)}
              placeholder="Contoh: Meja 04, less ice"
              className="w-full rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/40 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Metode Pembayaran Kafe</label>
            <div className="grid grid-cols-3 gap-2">
              {(["QRIS", "E-Wallet", "Tunai Kasir"] as CafePaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    paymentMethod === method
                      ? "bg-[#321B12] text-[#F7F0E7] border-[#321B12]"
                      : "bg-white text-[#321B12] border-[#321B12]/15"
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#321B12] py-3 text-sm font-medium text-[#F7F0E7] hover:bg-[#321B12]/90"
          >
            Konfirmasi Pesanan Kafe
          </button>
        </form>

        <aside className="md:col-span-2 rounded-3xl border border-[#321B12]/10 bg-white p-6 space-y-3 h-fit">
          <h2 className="font-serif-display text-xl font-semibold">Ringkasan Pesanan</h2>
          {items.length === 0 ? (
            <p className="text-xs text-[#321B12]/65">
              Keranjang kosong (akan memakai item demo jika langsung konfirmasi).
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-2">
                  <span>
                    {item.name} <strong>x{item.qty}</strong>
                  </span>
                  <span className="font-medium">
                    {formatRupiah(Number(item.price || 0) * Number(item.qty || 1))}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-[#321B12]/10 pt-3 flex justify-between font-bold text-sm">
            <span>Total</span>
            <span>{formatRupiah(total || 35000)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}