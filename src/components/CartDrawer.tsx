"use client";

import { useState } from "react";
import { X, Plus, Minus, Trash2, CheckCircle2 } from "lucide-react";
import { CartItem, formatRupiah } from "@/lib/store";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (customerName: string, address: string, paymentMethod: string) => void;
}

export default function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("QRIS");
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || items.length === 0) return;
    onCheckout(name.trim(), address.trim(), payment);
    setSuccess(true);
    setName("");
    setAddress("");
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-espresso/40 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold/20 px-6 py-4">
          <h2 className="font-serif text-2xl font-bold text-espresso">Keranjang Kamu</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-espresso/70 hover:bg-blush/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {success ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-full bg-sage p-4 text-espresso">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h3 className="font-serif text-2xl font-bold">Pesanan Berhasil!</h3>
              <p className="mt-1 text-sm text-espresso/70">
                Stok sudah terpotong otomatis. Cek pesanan di Admin Panel.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-espresso/60">
              <p className="font-serif text-xl">Keranjang masih kosong</p>
              <p className="mt-1 text-xs">Yuk pilih minuman atau pastry favoritmu!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-gold/20 bg-white p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-espresso">{item.name}</p>
                    <p className="text-xs font-medium text-gold">{formatRupiah(item.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="rounded-full bg-ivory p-1 hover:bg-blush"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-bold">{item.qty}</span>
                      <button
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="rounded-full bg-ivory p-1 hover:bg-blush"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="rounded-full p-2 text-espresso/40 hover:bg-blush hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !success && (
          <form onSubmit={handleSubmit} className="border-t border-gold/20 bg-white p-6">
            <div className="mb-3 space-y-2.5">
              <input
                type="text"
                required
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-sm outline-none focus:border-espresso"
              />
              <input
                type="text"
                required
                placeholder="Alamat Pengiriman"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-sm outline-none focus:border-espresso"
              />
              <select
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
                className="w-full rounded-xl border border-gold/30 bg-ivory px-3.5 py-2 text-sm outline-none focus:border-espresso"
              >
                <option value="QRIS">QRIS (Instan)</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="E-Wallet (GoPay/OVO/DANA)">E-Wallet (GoPay/OVO/DANA)</option>
                <option value="COD">Bayar di Tempat (COD)</option>
              </select>
            </div>

            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="text-espresso/70">Total Pembayaran</span>
              <span className="font-serif text-xl font-bold text-espresso">
                {formatRupiah(total)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-espresso py-3 text-sm font-semibold text-ivory transition hover:opacity-90"
            >
              Checkout Sekarang
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
