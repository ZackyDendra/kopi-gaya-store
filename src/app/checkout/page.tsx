"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, Truck, Wallet } from "lucide-react";

const METHODS = [
  { id: "qris", label: "QRIS (Instan)", icon: Wallet },
  { id: "va", label: "Virtual Account BCA / Mandiri", icon: CreditCard },
  { id: "cod", label: "Bayar di Tempat / Pickup", icon: Truck },
];

export default function CheckoutPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState("qris");
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="min-h-screen bg-[#F7F0E7] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-white p-8 text-center shadow-sm border border-[#321B12]/10 space-y-4">
          <CheckCircle2 className="h-12 w-12 text-[#89927A] mx-auto" />
          <h1 className="font-serif-display text-3xl font-semibold text-[#321B12]">
            Pesanan Diterima
          </h1>
          <p className="text-sm text-[#321B12]/70">
            Terima kasih, <strong>{name || "Pelanggan"}</strong>. Stok bahan baku (susu, creamer, kopi, dan cup) otomatis dikurangi pada laporan admin.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Link
              href="/"
              className="flex-1 rounded-full border border-[#321B12]/20 py-2.5 text-sm font-medium text-[#321B12]"
            >
              Kembali ke Menu
            </Link>
            <Link
              href="/admin"
              className="flex-1 rounded-full bg-[#321B12] py-2.5 text-sm font-medium text-[#F7F0E7]"
            >
              Lihat Laporan Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#321B12]/75 mb-6">
          <ArrowLeft className="h-4 w-4" />
          Kembali Belanja
        </Link>

        <h1 className="font-serif-display text-3xl font-semibold mb-6">Checkout Pesanan</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-3xl bg-white p-6 border border-[#321B12]/10 space-y-4">
              <h2 className="font-semibold text-base">1. Data Pemesan</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Nama Lengkap</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Andi Pratama"
                    className="w-full rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/40 px-3.5 py-2.5 text-sm focus:border-[#321B12] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Nomor WhatsApp</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-xl border border-[#321B12]/15 bg-[#F7F0E7]/40 px-3.5 py-2.5 text-sm focus:border-[#321B12] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 border border-[#321B12]/10 space-y-3">
              <h2 className="font-semibold text-base">2. Metode Pembayaran</h2>
              <div className="space-y-2">
                {METHODS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMethod(id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-sm font-medium transition ${
                      method === id
                        ? "border-[#321B12] bg-[#F7F0E7]"
                        : "border-[#321B12]/10 hover:bg-[#F7F0E7]/40"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        method === id ? "border-[#321B12] bg-[#321B12]" : "border-[#321B12]/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white p-6 border border-[#321B12]/10 space-y-4 sticky top-6">
              <h2 className="font-semibold text-base">Ringkasan Pesanan</h2>
              <div className="space-y-2 text-sm border-b border-[#321B12]/10 pb-4">
                <div className="flex justify-between">
                  <span className="text-[#321B12]/70">Caramel Oat Latte (2x)</span>
                  <span className="font-medium">Rp 70.000</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#321B12]/70">Biaya Layanan</span>
                  <span className="font-medium">Rp 2.000</span>
                </div>
              </div>
              <div className="flex justify-between text-base font-bold">
                <span>Total Bayar</span>
                <span>Rp 72.000</span>
              </div>
              <button
                type="button"
                onClick={() => setDone(true)}
                className="w-full rounded-full bg-[#321B12] py-3 text-sm font-medium text-[#F7F0E7] transition hover:bg-[#321B12]/90"
              >
                Bayar &amp; Selesaikan Pesanan
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}