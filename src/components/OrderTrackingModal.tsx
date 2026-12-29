"use client";

import React from "react";
import { CheckCircle2, Clock, Coffee, X } from "lucide-react";
import { formatRupiah } from "@/lib/store";
import type { StoredOrder } from "@/lib/inventory";

interface OrderTrackingModalProps {
  open: boolean;
  onClose: () => void;
  orders: StoredOrder[];
  activeCustomerName?: string;
  isAdmin?: boolean;
}

const STEPS = ["Menunggu", "Diproses", "Siap Diambil", "Selesai"] as const;

export default function OrderTrackingModal({
  open,
  onClose,
  orders,
  activeCustomerName,
  isAdmin = false,
}: OrderTrackingModalProps) {
  if (!open) return null;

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

  return (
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
              const currentIdx = Math.max(
                0,
                STEPS.indexOf(order.status as (typeof STEPS)[number])
              );
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#321B12]/10 bg-white p-4 space-y-3"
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
                    <span className="rounded-full bg-[#F7F0E7] px-3 py-1 text-xs font-semibold">
                      {order.status}
                    </span>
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
  );
}