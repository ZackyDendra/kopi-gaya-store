"use client";

import React, { useEffect, useState } from "react";
import { Coffee, Minus, Plus, Store, Trash2, Utensils, X } from "lucide-react";
import { formatRupiah, type CartItem } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import {
  submitCafeOrder,
  type CafeOrderType,
  type CafePaymentMethod,
  type StoredOrder,
} from "@/lib/inventory";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onCheckout?: (order: StoredOrder) => void;
}

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [orderType, setOrderType] = useState<CafeOrderType>("Dine-in");
  const [tableOrNote, setTableOrNote] = useState("Meja 04");
  const [paymentMethod, setPaymentMethod] = useState<CafePaymentMethod>("QRIS");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const session = getSessionUser();
    if (session?.name) {
      setCustomerName(session.name);
    }
  }, [open]);

  if (!open) return null;

  const total = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1),
    0
  );

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Keranjang masih kosong.");
      return;
    }

    const { order } = submitCafeOrder({
      items,
      customerName,
      orderType,
      tableOrNote,
      paymentMethod,
    });

    onClose();
    onCheckout?.(order);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F7F0E7] text-[#321B12] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#321B12]/10 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5" />
            <h2 className="font-serif-display text-xl font-semibold">Keranjang Kamu</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-[#321B12]/10"
            aria-label="Tutup keranjang"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#321B12]/20 bg-white/70 p-8 text-center text-sm text-[#321B12]/65">
              Belum ada menu di keranjang.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#321B12]/10 bg-white p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-[#321B12]/65">{formatRupiah(item.price)}</p>
                  <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#321B12]/15 px-2 py-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.qty - 1)}
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[16px] text-center font-semibold">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, item.qty + 1)}
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="rounded-full p-2 text-[#321B12]/60 hover:bg-rose-50 hover:text-rose-700"
                  aria-label="Hapus item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Form Kafe (Tanpa Alamat Pengiriman) */}
        <form
          onSubmit={handleConfirmOrder}
          className="border-t border-[#321B12]/10 bg-white p-4 space-y-3"
        >
          <input
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama Pemesan"
            className="w-full rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/50 px-3.5 py-2 text-sm focus:border-[#321B12] focus:outline-none"
          />

          <div className="grid grid-cols-2 gap-2">
            {(["Dine-in", "Pickup"] as CafeOrderType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  setOrderType(type);
                  setTableOrNote(type === "Dine-in" ? "Meja 04" : "Ambil di Bar");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold ${
                  orderType === type
                    ? "border-[#321B12] bg-[#321B12] text-[#F7F0E7]"
                    : "border-[#321B12]/15 bg-white text-[#321B12]"
                }`}
              >
                {type === "Dine-in" ? <Utensils className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              value={tableOrNote}
              onChange={(e) => setTableOrNote(e.target.value)}
              placeholder={orderType === "Dine-in" ? "No. Meja / Catatan" : "Catatan Ambil"}
              className="rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/50 px-3 py-2 text-xs focus:border-[#321B12] focus:outline-none"
            />
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as CafePaymentMethod)}
              className="rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/50 px-3 py-2 text-xs focus:border-[#321B12] focus:outline-none"
            >
              <option value="QRIS">QRIS (Instan)</option>
              <option value="E-Wallet">E-Wallet</option>
              <option value="Tunai Kasir">Tunai Kasir</option>
            </select>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-1 text-sm">
            <span className="text-[#321B12]/70">Total Pembayaran</span>
            <span className="font-serif-display text-lg font-bold">{formatRupiah(total)}</span>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#321B12] py-3 text-sm font-medium text-[#F7F0E7] hover:bg-[#321B12]/90"
          >
            Pesan Sekarang
          </button>
        </form>
      </div>
    </div>
  );
}