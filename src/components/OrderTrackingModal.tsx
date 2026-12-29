"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, Coffee, PartyPopper, RotateCcw, X } from "lucide-react";
import { formatRupiah } from "@/lib/store";
import type { StoredOrder } from "@/lib/inventory";
import CelebrationConfetti from "@/components/CelebrationConfetti";

interface OrderTrackingModalProps {
  open: boolean;
  onClose: () => void;
  orders: StoredOrder[];
  activeCustomerName?: string;
  isAdmin?: boolean;
}

const STEPS = ["Menunggu", "Diproses", "Siap Diambil", "Selesai"] as const;
const CELEBRATED_KEY = "kopi_gaya_celebrated_orders_v1";

function readCelebratedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CELEBRATED_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCelebratedIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CELEBRATED_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export default function OrderTrackingModal({
  open,
  onClose,
  orders,
  activeCustomerName,
  isAdmin = false,
}: OrderTrackingModalProps) {
  const [celebrateOrder, setCelebrateOrder] = useState<StoredOrder | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const normalizedActive = (activeCustomerName || "").trim().toLowerCase();

  const list = isAdmin
    ? orders
    : normalizedActive
      ? orders.filter(
          (o) =>
            (o.customerName || o.customer || "").trim().toLowerCase() ===
            normalizedActive
        )
      : [];

  useEffect(() => {
    if (!open) {
      setShowConfetti(false);
      return;
    }

    const completedOrder = list.find((o) => o.status === "Selesai");
    if (!completedOrder) {
      setCelebrateOrder(null);
      setShowConfetti(false);
      return;
    }

    const seen = readCelebratedIds();
    if (!seen.includes(completedOrder.id)) {
      setCelebrateOrder(completedOrder);
      setShowConfetti(true);
      saveCelebratedIds([...seen, completedOrder.id]);
      const timer = setTimeout(() => setShowConfetti(false), 3600);
      return () => clearTimeout(timer);
    }
  }, [open, list]);

  const triggerReplay = (order: StoredOrder) => {
    setCelebrateOrder(order);
    setShowConfetti(false);
    requestAnimationFrame(() => {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3600);
    });
  };

  if (!open) return null;

  return (
    <>
      <CelebrationConfetti active={showConfetti} />

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#321B12]/15 bg-[#F7F0E7] p-6 text-[#321B12] shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Coffee className="h-5 w-5" />
              <h2 className="font-serif-display text-2xl font-semibold">
                Tracking Pesanan
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 hover:bg-[#321B12]/10"
              aria-label="Tutup tracking"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {celebrateOrder && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#89927A]/40 bg-gradient-to-r from-[#E9C6B4]/65 via-white to-[#D8B995]/55 px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#321B12] text-[#F7F0E7]">
                  <PartyPopper className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">
                    Pesanan #{celebrateOrder.id} Sudah Selesai!
                  </p>
                  <p className="text-[11px] text-[#321B12]/75">
                    Terima kasih sudah ngopi di Kopi &amp; Gaya.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerReplay(celebrateOrder)}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#321B12]/20 bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-[#F7F0E7]"
              >
                <RotateCcw className="h-3 w-3" />
                Ulangi
              </button>
            </div>
          )}

          {list.length === 0 ? (
            <div className="rounded-2xl border border-[#321B12]/10 bg-white p-6 text-center space-y-2">
              <p className="text-sm font-semibold">
                {normalizedActive
                  ? `Belum ada pesanan atas nama ${activeCustomerName}.`
                  : "Silakan login sebagai Customer untuk melihat pesananmu."}
              </p>
              <p className="text-xs text-[#321B12]/65">
                Setelah checkout, status pesananmu (Menunggu, Diproses, Siap Diambil, Selesai) akan muncul di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((order) => {
                const isDone = order.status === "Selesai";
                const currentIdx = Math.max(
                  0,
                  STEPS.indexOf(order.status as (typeof STEPS)[number])
                );
                return (
                  <div
                    key={order.id}
                    className={`rounded-2xl border p-4 space-y-3 transition ${
                      isDone
                        ? "border-[#89927A]/50 bg-white ring-2 ring-[#D8B995]/50"
                        : "border-[#321B12]/10 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">
                          #{order.id} — {order.customerName || order.customer}
                        </p>
                        <p className="text-xs text-[#321B12]/65">
                          {order.orderType || "Dine-in"} • {order.tableOrNote || "Meja 01"} •{" "}
                          {order.paymentMethod || "QRIS"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {isDone && (
                          <button
                            type="button"
                            onClick={() => triggerReplay(order)}
                            className="rounded-full bg-[#E9C6B4]/60 px-2.5 py-1 text-[11px] font-semibold text-[#321B12] hover:bg-[#E9C6B4]"
                          >
                            🎉 Efek
                          </button>
                        )}
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isDone
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-[#F7F0E7] text-[#321B12]"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {order.itemsSummary && (
                      <p className="text-xs text-[#321B12]/75">{order.itemsSummary}</p>
                    )}

                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {STEPS.map((step, idx) => {
                        const done = idx <= currentIdx;
                        return (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                done ? "bg-[#89927A]" : "bg-[#321B12]/15"
                              }`}
                            />
                            <div className="flex items-center gap-1 text-[10px] font-medium">
                              {done ? (
                                <CheckCircle2 className="h-3 w-3 text-[#89927A] shrink-0" />
                              ) : (
                                <Clock className="h-3 w-3 text-[#321B12]/35 shrink-0" />
                              )}
                              <span className="truncate">{step}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-between border-t border-[#321B12]/5 pt-2 text-xs">
                      <span className="text-[#321B12]/60">{order.date || "Hari ini"}</span>
                      <span className="font-bold">{formatRupiah(order.total)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}